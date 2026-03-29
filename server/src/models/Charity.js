import mongoose from 'mongoose'

const charitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  shortDescription: {
    type: String,
    maxlength: 200
  },
  logo: {
    type: String
  },
  images: [{
    type: String
  }],
  website: String,
  email: String,
  phone: String,
  address: String,
  events: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    date: Date,
    location: String,
    image: String
  }],
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalDonated: {
    type: Number,
    default: 0
  },
  donorCount: {
    type: Number,
    default: 0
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

charitySchema.pre('save', function(next) {
  this.updatedAt = new Date()
  next()
})

export default mongoose.model('Charity', charitySchema)
