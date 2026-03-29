import mongoose from 'mongoose'

const winnerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  drawId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Draw',
    required: true
  },
  matchType: {
    type: String,
    enum: ['3-match', '4-match', '5-match'],
    required: true
  },
  matchCount: {
    type: Number,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  userScores: [{
    type: Number
  }],
  winningNumbers: [{
    type: Number
  }],
  proofImage: {
    type: String
  },
  proofUploadedAt: Date,
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'paid'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  paidAt: Date,
  payoutReference: String,
  adminNotes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
})

winnerSchema.index({ drawId: 1, userId: 1 })

export default mongoose.model('Winner', winnerSchema)
