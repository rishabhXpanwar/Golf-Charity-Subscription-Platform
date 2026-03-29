import Score from '../models/Score.js'
import User from '../models/User.js'

export const getScores = async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(5)
    
    res.json(scores)
  } catch (error) {
    console.error('Get scores error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const addScore = async (req, res) => {
  try {
    const { score, date, courseName } = req.body
    
    if (score < 1 || score > 45) {
      return res.status(400).json({ message: 'Score must be between 1 and 45' })
    }
    
    const existingScores = await Score.find({ userId: req.user._id }).sort({ date: -1 })
    
    if (existingScores.length >= 5) {
      await Score.findByIdAndDelete(existingScores[existingScores.length - 1]._id)
    }
    
    const newScore = await Score.create({
      userId: req.user._id,
      score,
      date: date || new Date(),
      courseName
    })
    
    const scores = await Score.find({ userId: req.user._id }).sort({ date: -1 })
    
    res.status(201).json(scores)
  } catch (error) {
    console.error('Add score error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateScore = async (req, res) => {
  try {
    const { id } = req.params
    const { score, date, courseName } = req.body
    
    if (score !== undefined && (score < 1 || score > 45)) {
      return res.status(400).json({ message: 'Score must be between 1 and 45' })
    }
    
    const existingScore = await Score.findOne({ _id: id, userId: req.user._id })
    
    if (!existingScore) {
      return res.status(404).json({ message: 'Score not found' })
    }
    
    const updatedScore = await Score.findByIdAndUpdate(
      id,
      { score, date, courseName },
      { new: true, runValidators: true }
    )
    
    const scores = await Score.find({ userId: req.user._id }).sort({ date: -1 })
    
    res.json(scores)
  } catch (error) {
    console.error('Update score error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteScore = async (req, res) => {
  try {
    const { id } = req.params
    
    const score = await Score.findOneAndDelete({ _id: id, userId: req.user._id })
    
    if (!score) {
      return res.status(404).json({ message: 'Score not found' })
    }
    
    const scores = await Score.find({ userId: req.user._id }).sort({ date: -1 })
    
    res.json(scores)
  } catch (error) {
    console.error('Delete score error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getUserScoresForDraw = async (userId) => {
  const scores = await Score.find({ userId }).sort({ date: -1 }).limit(5)
  return scores.map(s => s.score)
}
