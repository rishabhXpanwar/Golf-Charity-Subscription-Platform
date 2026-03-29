import { Router } from 'express'
import { 
  getDraws, 
  getDraw, 
  getUpcomingDraw, 
  runDraw, 
  simulateDraw 
} from '../controllers/drawController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/', getDraws)
router.get('/upcoming', getUpcomingDraw)
router.get('/:id', getDraw)
router.post('/run', protect, adminOnly, runDraw)
router.post('/simulate', protect, adminOnly, simulateDraw)

export default router
