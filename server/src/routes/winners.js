import { Router } from 'express'
import multer from 'multer'
import { 
  getWinners, 
  getUserWinnings, 
  getWinner, 
  uploadProof, 
  verifyWinner, 
  markAsPaid 
} from '../controllers/winnerController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()

const upload = multer({ dest: 'uploads/' })

router.get('/', protect, adminOnly, getWinners)
router.get('/my-winnings', protect, getUserWinnings)
router.get('/:id', protect, getWinner)
router.post('/:id/proof', protect, upload.single('proof'), uploadProof)
router.put('/:id/verify', protect, adminOnly, verifyWinner)
router.put('/:id/paid', protect, adminOnly, markAsPaid)

export default router
