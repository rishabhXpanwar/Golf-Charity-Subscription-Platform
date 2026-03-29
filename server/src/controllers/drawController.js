import Draw from '../models/Draw.js'
import Winner from '../models/Winner.js'
import Score from '../models/Score.js'
import User from '../models/User.js'
import { getUserScoresForDraw } from './scoreController.js'

const PRIZE_DISTRIBUTION = {
  fiveMatch: 0.40,
  fourMatch: 0.35,
  threeMatch: 0.25
}

const SUBSCRIPTION_POOL_PERCENTAGE = 0.60

const generateRandomNumbers = () => {
  const numbers = new Set()
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1)
  }
  return Array.from(numbers).sort((a, b) => a - b)
}

const generateAlgorithmicNumbers = async () => {
  const scoreFrequency = {}
  
  const allScores = await Score.find({})
  
  allScores.forEach(scoreDoc => {
    const s = scoreDoc.score
    scoreFrequency[s] = (scoreFrequency[s] || 0) + 1
  })
  
  const sortedByFrequency = Object.entries(scoreFrequency)
    .sort((a, b) => b[1] - a[1])
  
  const mostFrequent = sortedByFrequency.slice(0, 10).map(([num]) => parseInt(num))
  
  const numbers = new Set()
  
  for (let i = 0; i < 3 && numbers.size < 5; i++) {
    const randomIndex = Math.floor(Math.random() * mostFrequent.length)
    numbers.add(mostFrequent[randomIndex])
  }
  
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1)
  }
  
  return Array.from(numbers).sort((a, b) => a - b)
}

const countMatches = (userScores, winningNumbers) => {
  return userScores.filter(score => winningNumbers.includes(score)).length
}

const calculatePrizePool = async () => {
  const activeSubscribers = await User.countDocuments({ subscriptionStatus: 'active' })
  
  const avgSubscriptionAmount = 1500
  
  const totalPool = activeSubscribers * avgSubscriptionAmount * SUBSCRIPTION_POOL_PERCENTAGE
  
  return {
    total: totalPool,
    fiveMatch: totalPool * PRIZE_DISTRIBUTION.fiveMatch,
    fourMatch: totalPool * PRIZE_DISTRIBUTION.fourMatch,
    threeMatch: totalPool * PRIZE_DISTRIBUTION.threeMatch,
    subscriberCount: activeSubscribers
  }
}

export const getDraws = async (req, res) => {
  try {
    const draws = await Draw.find()
      .sort({ createdAt: -1 })
      .limit(12)
      .populate('results.userId', 'firstName lastName email')
    
    res.json(draws)
  } catch (error) {
    console.error('Get draws error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getDraw = async (req, res) => {
  try {
    const { id } = req.params
    
    const draw = await Draw.findById(id)
      .populate('results.userId', 'firstName lastName email')
    
    if (!draw) {
      return res.status(404).json({ message: 'Draw not found' })
    }
    
    res.json(draw)
  } catch (error) {
    console.error('Get draw error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getUpcomingDraw = async (req, res) => {
  try {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    let draw = await Draw.findOne({ month: currentMonth })
    
    if (!draw) {
      const prizePool = await calculatePrizePool()
      draw = await Draw.create({
        month: currentMonth,
        year: now.getFullYear(),
        prizePool: {
          total: prizePool.total,
          fiveMatch: prizePool.fiveMatch,
          fourMatch: prizePool.fourMatch,
          threeMatch: prizePool.threeMatch
        },
        status: 'pending'
      })
    }
    
    res.json(draw)
  } catch (error) {
    console.error('Get upcoming draw error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const runDraw = async (req, res) => {
  try {
    const { drawType = 'random' } = req.body
    
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    let draw = await Draw.findOne({ month: currentMonth })
    
    if (draw && draw.status === 'published') {
      return res.status(400).json({ message: 'Draw already published for this month' })
    }
    
    const winningNumbers = drawType === 'algorithmic'
      ? await generateAlgorithmicNumbers()
      : generateRandomNumbers()
    
    const prizePool = await calculatePrizePool()
    
    const activeUsers = await User.find({ subscriptionStatus: 'active' })
    
    const results = []
    const winners = {
      fiveMatch: [],
      fourMatch: [],
      threeMatch: []
    }
    
    for (const user of activeUsers) {
      const userScores = await getUserScoresForDraw(user._id)
      
      if (userScores.length > 0) {
        const matchCount = countMatches(userScores, winningNumbers)
        
        results.push({
          userId: user._id,
          matchCount,
          scores: userScores,
          prize: 0
        })
        
        if (matchCount >= 3) {
          const matchType = matchCount === 5 ? 'fiveMatch' : matchCount === 4 ? 'fourMatch' : 'threeMatch'
          winners[matchType].push({
            user,
            matchCount,
            scores: userScores
          })
        }
      }
    }
    
    const prizeAmounts = {
      fiveMatch: winners.fiveMatch.length > 0 
        ? prizePool.fiveMatch / winners.fiveMatch.length 
        : 0,
      fourMatch: winners.fourMatch.length > 0 
        ? prizePool.fourMatch / winners.fourMatch.length 
        : 0,
      threeMatch: winners.threeMatch.length > 0 
        ? prizePool.threeMatch / winners.threeMatch.length 
        : 0
    }
    
    for (const winner of winners.fiveMatch) {
      results.find(r => r.userId.toString() === winner.user._id.toString()).prize = prizeAmounts.fiveMatch
    }
    for (const winner of winners.fourMatch) {
      results.find(r => r.userId.toString() === winner.user._id.toString()).prize = prizeAmounts.fourMatch
    }
    for (const winner of winners.threeMatch) {
      results.find(r => r.userId.toString() === winner.user._id.toString()).prize = prizeAmounts.threeMatch
    }
    
    let jackpotRollover = 0
    if (winners.fiveMatch.length === 0) {
      jackpotRollover = prizePool.fiveMatch
    }
    
    if (!draw) {
      draw = new Draw({
        month: currentMonth,
        year: now.getFullYear()
      })
    }
    
    draw.winningNumbers = winningNumbers
    draw.drawType = drawType
    draw.prizePool = prizePool
    draw.jackpotRollover = jackpotRollover
    draw.results = results
    draw.participantCount = activeUsers.length
    draw.runAt = new Date()
    draw.status = 'published'
    draw.publishedAt = new Date()
    
    await draw.save()
    
    for (const winner of winners.fiveMatch) {
      await Winner.create({
        userId: winner.user._id,
        drawId: draw._id,
        matchType: '5-match',
        matchCount: 5,
        amount: prizeAmounts.fiveMatch,
        userScores: winner.scores,
        winningNumbers
      })
    }
    
    for (const winner of winners.fourMatch) {
      await Winner.create({
        userId: winner.user._id,
        drawId: draw._id,
        matchType: '4-match',
        matchCount: 4,
        amount: prizeAmounts.fourMatch,
        userScores: winner.scores,
        winningNumbers
      })
    }
    
    for (const winner of winners.threeMatch) {
      await Winner.create({
        userId: winner.user._id,
        drawId: draw._id,
        matchType: '3-match',
        matchCount: 3,
        amount: prizeAmounts.threeMatch,
        userScores: winner.scores,
        winningNumbers
      })
    }
    
    res.json({
      draw,
      winners: {
        fiveMatch: winners.fiveMatch.length,
        fourMatch: winners.fourMatch.length,
        threeMatch: winners.threeMatch.length
      },
      prizeAmounts
    })
  } catch (error) {
    console.error('Run draw error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const simulateDraw = async (req, res) => {
  try {
    const { drawType = 'random' } = req.body
    
    const winningNumbers = drawType === 'algorithmic'
      ? await generateAlgorithmicNumbers()
      : generateRandomNumbers()
    
    const prizePool = await calculatePrizePool()
    
    const activeUsers = await User.find({ subscriptionStatus: 'active' })
    
    const results = {
      fiveMatch: 0,
      fourMatch: 0,
      threeMatch: 0,
      total: activeUsers.length
    }
    
    for (const user of activeUsers) {
      const userScores = await getUserScoresForDraw(user._id)
      
      if (userScores.length > 0) {
        const matchCount = countMatches(userScores, winningNumbers)
        
        if (matchCount === 5) results.fiveMatch++
        else if (matchCount === 4) results.fourMatch++
        else if (matchCount === 3) results.threeMatch++
      }
    }
    
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    let draw = await Draw.findOne({ month: currentMonth })
    
    if (!draw) {
      draw = await Draw.create({
        month: currentMonth,
        year: now.getFullYear(),
        winningNumbers,
        drawType,
        prizePool,
        results: [],
        participantCount: activeUsers.length,
        status: 'simulated',
        runAt: new Date()
      })
    } else {
      draw.winningNumbers = winningNumbers
      draw.drawType = drawType
      draw.prizePool = prizePool
      draw.participantCount = activeUsers.length
      draw.status = 'simulated'
      draw.runAt = new Date()
      await draw.save()
    }
    
    res.json({
      draw,
      simulation: results,
      prizeAmounts: {
        fiveMatch: results.fiveMatch > 0 ? prizePool.fiveMatch / results.fiveMatch : prizePool.fiveMatch,
        fourMatch: results.fourMatch > 0 ? prizePool.fourMatch / results.fourMatch : 0,
        threeMatch: results.threeMatch > 0 ? prizePool.threeMatch / results.threeMatch : 0
      }
    })
  } catch (error) {
    console.error('Simulate draw error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
