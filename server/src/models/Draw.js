import mongoose from 'mongoose'

const drawSchema = new mongoose.Schema({
  month: {
    type: String,
    required: true,
    unique: true
  },
  year: {
    type: Number,
    required: true
  },
  winningNumbers: [{
    type: Number,
    min: 1,
    max: 45
  }],
  drawType: {
    type: String,
    enum: ['random', 'algorithmic'],
    default: 'random'
  },
  prizePool: {
    total: {
      type: Number,
      default: 0
    },
    fiveMatch: {
      type: Number,
      default: 0
    },
    fourMatch: {
      type: Number,
      default: 0
    },
    threeMatch: {
      type: Number,
      default: 0
    }
  },
  jackpotRollover: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'simulated', 'published'],
    default: 'pending'
  },
  results: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    matchCount: Number,
    prize: Number,
    scores: [Number]
  }],
  participantCount: {
    type: Number,
    default: 0
  },
  runAt: Date,
  publishedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model('Draw', drawSchema)
