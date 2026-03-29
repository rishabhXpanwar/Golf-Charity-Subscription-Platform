import { Router } from 'express'
import { 
  getUsers, 
  getUser, 
  editUser, 
  editUserScores, 
  getReports, 
  getAnalytics 
} from '../controllers/adminController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/users', protect, adminOnly, getUsers)
router.get('/users/:id', protect, adminOnly, getUser)
router.put('/users/:id', protect, adminOnly, editUser)
router.put('/users/:userId/scores', protect, adminOnly, editUserScores)
router.get('/reports', protect, adminOnly, getReports)
router.get('/analytics', protect, adminOnly, getAnalytics)

export default router
