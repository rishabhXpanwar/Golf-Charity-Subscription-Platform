import User from '../models/User.js'
import Score from '../models/Score.js'
import Winner from '../models/Winner.js'

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('selectedCharity')
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    
    res.json(user)
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { firstName, lastName, phone },
      { new: true, runValidators: true }
    ).select('-password').populate('selectedCharity')
    
    res.json(user)
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateCharity = async (req, res) => {
  try {
    const { charityId, percentage } = req.body
    
    const updateData = {}
    if (charityId) updateData.selectedCharity = charityId
    if (percentage !== undefined) {
      if (percentage < 10 || percentage > 100) {
        return res.status(400).json({ message: 'Charity percentage must be between 10 and 100' })
      }
      updateData.charityPercentage = percentage
    }
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password').populate('selectedCharity')
    
    res.json(user)
  } catch (error) {
    console.error('Update charity error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getUserStats = async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.user._id }).sort({ date: -1 }).limit(5)
    
    const winnings = await Winner.find({ userId: req.user._id })
    
    const totalWon = winnings.reduce((sum, w) => sum + w.amount, 0)
    const pendingAmount = winnings
      .filter(w => w.status === 'pending' || w.status === 'verified')
      .reduce((sum, w) => sum + w.amount, 0)
    
    res.json({
      scores,
      totalScores: scores.length,
      totalWon,
      pendingAmount,
      winningsCount: winnings.length,
      subscriptionStatus: req.user.subscriptionStatus,
      subscriptionPlan: req.user.subscriptionPlan,
      subscriptionEndDate: req.user.subscriptionEndDate,
      selectedCharity: req.user.selectedCharity,
      charityPercentage: req.user.charityPercentage
    })
  } catch (error) {
    console.error('Get user stats error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const joinDraw = async (req, res) => {
  try {
    const { drawType } = req.body
    
    if (!['3match', '4match', '5match'].includes(drawType)) {
      return res.status(400).json({ message: 'Invalid draw match type' })
    }
    
    if (req.user.subscriptionStatus !== 'active') {
      return res.status(403).json({ message: 'Active subscription required to join draw' })
    }

    // NEW: Check scores requirement
    const scoreCount = await Score.countDocuments({ userId: req.user._id })
    const requirement = { '5match': 5, '4match': 4, '3match': 3 }
    
    if (scoreCount < requirement[drawType]) {
      return res.status(400).json({ 
        message: `You need at least ${requirement[drawType]} scores to join the ${drawType} draw. You currently have ${scoreCount}.` 
      })
    }
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { currentDrawSelection: drawType },
      { new: true }
    ).select('-password')
    
    res.json({ message: `Successfully joined the ${drawType} draw!`, user })
  } catch (error) {
    console.error('Join draw error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
