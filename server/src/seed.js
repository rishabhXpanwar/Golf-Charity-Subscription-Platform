import mongoose from 'mongoose'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import User from './models/User.js'
import Charity from './models/Charity.js'
import Score from './models/Score.js'

dotenv.config()

const charities = [
  {
    name: 'First Tee',
    description: 'First Tee enables kids to build the strength of character that empowers them through a lifetime of new challenges. By seamlessly integrating the game of golf with life skills curriculum, we create learning experiences that build inner strength, self-confidence, and resilience that kids carry to everything they do.',
    shortDescription: 'Empowering youth through golf and character education',
    website: 'https://firsttee.org',
    email: 'info@firsttee.org',
    isFeatured: true
  },
  {
    name: 'Golf for Warriors',
    description: 'Providing golf programs and therapeutic recreation for wounded warriors, veterans, and their families. We use golf as a tool for rehabilitation, social connection, and mental wellness.',
    shortDescription: 'Supporting veterans through therapeutic golf programs',
    website: 'https://golfforwarriors.org',
    email: 'support@golfforwarriors.org',
    isFeatured: true
  },
  {
    name: 'Environmental Golf Initiative',
    description: 'Dedicated to promoting sustainable golf course management and environmental conservation. We work with courses worldwide to reduce water usage, eliminate harmful chemicals, and protect local ecosystems.',
    shortDescription: 'Sustainable golf for a greener future',
    website: 'https://egi.org',
    email: 'contact@egi.org',
    isFeatured: false
  },
  {
    name: 'Youth Golf Foundation',
    description: 'Making golf accessible to underprivileged children by providing free equipment, lessons, and course access. We believe every child deserves the opportunity to learn life lessons through golf.',
    shortDescription: 'Golf opportunities for underserved youth',
    website: 'https://youthgolffoundation.org',
    email: 'hello@youthgolffoundation.org',
    isFeatured: false
  },
  {
    name: 'PGA REACH',
    description: 'The charitable foundation of the PGA of America, impacting lives through golf. Our three pillars are Military, Youth, and Diversity & Inclusion, creating opportunities for all to enjoy the game.',
    shortDescription: 'PGA\'s charitable foundation for positive impact',
    website: 'https://pgareach.org',
    email: 'info@pgareach.org',
    isFeatured: true
  }
]

const generateRandomScores = () => {
  const scores = []
  for (let i = 0; i < 5; i++) {
    scores.push({
      score: Math.floor(Math.random() * 30) + 15,
      date: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000),
      courseName: ['Augusta National', 'Pebble Beach', 'St Andrews', 'TPC Sawgrass', 'Bethpage Black'][i]
    })
  }
  return scores
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    await Charity.deleteMany({})
    console.log('Cleared charities')

    await User.deleteMany({})
    console.log('Cleared users')

    await Score.deleteMany({})
    console.log('Cleared scores')

    const createdCharities = await Charity.insertMany(charities)
    console.log(`Created ${createdCharities.length} charities`)

    // Pre-hash password for efficiency
    const hashedPassword = await bcrypt.hash('admin123', 12)

    const adminUser = await User.create({
      email: 'admin@golfcharity.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      isAdmin: true,
      subscriptionStatus: 'active',
      subscriptionPlan: 'yearly',
      selectedCharity: createdCharities[0]._id,
      charityPercentage: 10
    })
    
    // Add default scores for admin
    const adminScores = generateRandomScores()
    for (const scoreData of adminScores) {
      await Score.create({
        userId: adminUser._id,
        ...scoreData
      })
    }
    console.log('Created admin user with scores (password: admin123)')

    const testUsers = []
    for (let i = 1; i <= 10; i++) {
      const user = await User.create({
        email: `user${i}@test.com`,
        password: hashedPassword,
        firstName: `Test`,
        lastName: `User${i}`,
        subscriptionStatus: i <= 7 ? 'active' : 'none',
        subscriptionPlan: i <= 5 ? 'monthly' : i <= 7 ? 'yearly' : 'none',
        selectedCharity: createdCharities[Math.floor(Math.random() * createdCharities.length)]._id,
        charityPercentage: Math.floor(Math.random() * 4 + 1) * 10
      })
      testUsers.push(user)

      const scores = generateRandomScores()
      for (const scoreData of scores) {
        await Score.create({
          userId: user._id,
          ...scoreData
        })
      }
    }
    console.log(`Created ${testUsers.length} test users (password: admin123)`)

    console.log('\n=== Database seeded successfully! ===')
    console.log('\nTest Credentials:')
    console.log('Admin: admin@golfcharity.com / admin123')
    console.log('User: user1@test.com / admin123')
    
    process.exit(0)
  } catch (error) {
    console.error('Seed error:', error)
    process.exit(1)
  }
}

seedDatabase()
