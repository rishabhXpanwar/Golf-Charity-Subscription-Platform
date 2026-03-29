import Winner from '../models/Winner.js'
import Draw from '../models/Draw.js'
import User from '../models/User.js'
import cloudinary from '../utils/cloudinary.js'

export const getWinners = async (req, res) => {
  try {
    const { status, limit = 20, page = 1 } = req.query
    
    const filter = {}
    if (status) filter.status = status
    
    const winners = await Winner.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('userId', 'firstName lastName email')
      .populate('drawId', 'month year')
    
    const total = await Winner.countDocuments(filter)
    
    res.json({
      winners,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get winners error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getUserWinnings = async (req, res) => {
  try {
    const winnings = await Winner.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('drawId', 'month year winningNumbers')
    
    res.json(winnings)
  } catch (error) {
    console.error('Get user winnings error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getWinner = async (req, res) => {
  try {
    const { id } = req.params
    
    const winner = await Winner.findById(id)
      .populate('userId', 'firstName lastName email')
      .populate('drawId', 'month year winningNumbers')
    
    if (!winner) {
      return res.status(404).json({ message: 'Winner not found' })
    }
    
    if (!req.user.isAdmin && winner.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' })
    }
    
    res.json(winner)
  } catch (error) {
    console.error('Get winner error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const uploadProof = async (req, res) => {
  try {
    const { id } = req.params
    
    const winner = await Winner.findOne({ _id: id, userId: req.user._id })
    
    if (!winner) {
      return res.status(404).json({ message: 'Winner record not found' })
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'No proof image provided' })
    }
    
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'winner-proofs',
      transformation: [
        { width: 1200, height: 900, crop: 'limit' }
      ]
    })
    
    winner.proofImage = result.secure_url
    winner.proofUploadedAt = new Date()
    await winner.save()
    
    res.json({
      message: 'Proof uploaded successfully',
      winner
    })
  } catch (error) {
    console.error('Upload proof error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const verifyWinner = async (req, res) => {
  try {
    const { id } = req.params
    const { status, adminNotes } = req.body
    
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be verified or rejected' })
    }
    
    const winner = await Winner.findByIdAndUpdate(
      id,
      {
        status,
        adminNotes,
        verifiedBy: req.user._id,
        verifiedAt: new Date()
      },
      { new: true }
    ).populate('userId', 'firstName lastName email')
    
    if (!winner) {
      return res.status(404).json({ message: 'Winner not found' })
    }
    
    res.json(winner)
  } catch (error) {
    console.error('Verify winner error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const markAsPaid = async (req, res) => {
  try {
    const { id } = req.params
    const { payoutReference } = req.body
    
    const winner = await Winner.findById(id)
    
    if (!winner) {
      return res.status(404).json({ message: 'Winner not found' })
    }
    
    if (winner.status !== 'verified') {
      return res.status(400).json({ message: 'Winner must be verified before marking as paid' })
    }
    
    winner.status = 'paid'
    winner.paidAt = new Date()
    winner.payoutReference = payoutReference
    
    await winner.save()
    
    res.json(winner)
  } catch (error) {
    console.error('Mark as paid error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
