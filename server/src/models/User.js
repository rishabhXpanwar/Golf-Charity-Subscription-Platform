import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  selectedCharity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Charity'
  },
  charityPercentage: {
    type: Number,
    default: 10,
    min: 10,
    max: 100
  },
  subscriptionStatus: {
    type: String,
    enum: ['none', 'active', 'inactive', 'cancelled'],
    default: 'none'
  },
  subscriptionPlan: {
    type: String,
    enum: ['none', 'monthly', 'yearly'],
    default: 'none'
  },
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  subscriptionEndDate: Date,
  currentDrawSelection: {
    type: String,
    enum: ['none', '3match', '4match', '5match'],
    default: 'none'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

userSchema.pre('save', function(next) {
  this.updatedAt = new Date()
  next()
})

export default mongoose.model('User', userSchema)
