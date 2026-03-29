import User from '../models/User.js'
import Score from '../models/Score.js'
import Subscription from '../models/Subscription.js'
import Draw from '../models/Draw.js'
import Winner from '../models/Winner.js'
import Charity from '../models/Charity.js'

export const getUsers = async (req, res) => {
  try {
    const { status, search, limit = 20, page = 1 } = req.query
    
    const filter = {}
    if (status) filter.subscriptionStatus = status
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }
    
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('selectedCharity', 'name')
    
    const total = await User.countDocuments(filter)
    
    res.json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get users error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getUser = async (req, res) => {
  try {
    const { id } = req.params
    
    const user = await User.findById(id)
      .select('-password')
      .populate('selectedCharity')
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    
    const scores = await Score.find({ userId: id }).sort({ date: -1 })
    const winnings = await Winner.find({ userId: id })
      .populate('drawId', 'month year')
      .sort({ createdAt: -1 })
    const subscription = await Subscription.findOne({ userId: id })
    
    res.json({
      user,
      scores,
      winnings,
      subscription
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const editUser = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body
    
    delete updateData.password
    delete updateData.stripeCustomerId
    delete updateData.stripeSubscriptionId
    
    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password').populate('selectedCharity')
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    
    res.json(user)
  } catch (error) {
    console.error('Edit user error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const editUserScores = async (req, res) => {
  try {
    const { userId } = req.params
    const { scores } = req.body
    
    if (!Array.isArray(scores)) {
      return res.status(400).json({ message: 'Scores must be an array' })
    }
    
    await Score.deleteMany({ userId })
    
    const scoreDocs = scores.map(s => ({
      userId,
      score: s.score,
      date: s.date || new Date(),
      courseName: s.courseName
    }))
    
    await Score.insertMany(scoreDocs)
    
    const updatedScores = await Score.find({ userId }).sort({ date: -1 })
    
    res.json(updatedScores)
  } catch (error) {
    console.error('Edit user scores error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getReports = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const activeSubscribers = await User.countDocuments({ subscriptionStatus: 'active' })
    const monthlySubscribers = await User.countDocuments({ 
      subscriptionPlan: 'monthly',
      subscriptionStatus: 'active'
    })
    const yearlySubscribers = await User.countDocuments({ 
      subscriptionPlan: 'yearly',
      subscriptionStatus: 'active'
    })
    
    const totalDraws = await Draw.countDocuments({ status: 'published' })
    const totalWinners = await Winner.countDocuments()
    const paidWinners = await Winner.countDocuments({ status: 'paid' })
    const pendingWinners = await Winner.countDocuments({ status: 'pending' })
    
    const prizeStats = await Winner.aggregate([
      {
        $group: {
          _id: '$matchType',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ])
    
    const totalPrizeDistributed = await Winner.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
    
    const charityStats = await User.aggregate([
      {
        $match: { selectedCharity: { $ne: null } }
      },
      {
        $group: {
          _id: '$selectedCharity',
          donorCount: { $sum: 1 },
          totalPercentage: { $sum: '$charityPercentage' }
        }
      },
      {
        $lookup: {
          from: 'charities',
          localField: '_id',
          foreignField: '_id',
          as: 'charity'
        }
      },
      {
        $unwind: '$charity'
      },
      {
        $project: {
          charityName: '$charity.name',
          donorCount: 1,
          avgPercentage: { $divide: ['$totalPercentage', '$donorCount'] }
        }
      }
    ])
    
    res.json({
      users: {
        total: totalUsers,
        activeSubscribers,
        monthlySubscribers,
        yearlySubscribers,
        subscriptionRate: totalUsers > 0 
          ? ((activeSubscribers / totalUsers) * 100).toFixed(1) 
          : 0
      },
      draws: {
        total: totalDraws
      },
      winners: {
        total: totalWinners,
        paid: paidWinners,
        pending: pendingWinners,
        byType: prizeStats.reduce((acc, stat) => {
          acc[stat._id] = { count: stat.count, totalAmount: stat.totalAmount }
          return acc
        }, {})
      },
      prizes: {
        totalDistributed: totalPrizeDistributed[0]?.total || 0
      },
      charities: charityStats
    })
  } catch (error) {
    console.error('Get reports error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getAnalytics = async (req, res) => {
  try {
    const last6Months = new Date()
    last6Months.setMonth(last6Months.getMonth() - 6)
    
    const subscriberGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: last6Months }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          newUsers: { $sum: 1 },
          newSubscribers: {
            $sum: { $cond: [{ $eq: ['$subscriptionStatus', 'active'] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ])
    
    const drawPerformance = await Draw.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: { year: '$year', month: '$month' },
          totalParticipants: { $sum: '$participantCount' },
          totalPrizePool: { $sum: '$prizePool.total' },
          avgParticipants: { $avg: '$participantCount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ])
    
    res.json({
      subscriberGrowth,
      drawPerformance
    })
  } catch (error) {
    console.error('Get analytics error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
