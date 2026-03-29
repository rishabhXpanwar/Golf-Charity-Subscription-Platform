import { validationResult } from 'express-validator'

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    })
  }
  
  next()
}

export const validateScore = (score) => {
  if (typeof score !== 'number') return false
  if (score < 1 || score > 45) return false
  if (!Number.isInteger(score)) return false
  return true
}

export const validateScores = (scores) => {
  if (!Array.isArray(scores)) return false
  if (scores.length === 0 || scores.length > 5) return false
  return scores.every(validateScore)
}
