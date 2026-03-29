import { Router } from 'express'
import { getProfile, updateProfile, updateCharity, getUserStats, joinDraw } from '../controllers/userController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/profile', protect, getProfile)
router.put('/profile', protect, updateProfile)
router.put('/charity', protect, updateCharity)
router.get('/stats', protect, getUserStats)
router.post('/join-draw', protect, joinDraw)

export default router
