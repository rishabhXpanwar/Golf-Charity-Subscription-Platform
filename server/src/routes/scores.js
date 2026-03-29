import { Router } from 'express'
import { getScores, addScore, updateScore, deleteScore } from '../controllers/scoreController.js'
import { protect, activeSubscriber } from '../middleware/auth.js'

const router = Router()

router.get('/', protect, getScores)
router.post('/', protect, activeSubscriber, addScore)
router.put('/:id', protect, updateScore)
router.delete('/:id', protect, deleteScore)

export default router
