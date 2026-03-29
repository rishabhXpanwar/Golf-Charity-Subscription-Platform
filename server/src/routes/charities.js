import { Router } from 'express'
import multer from 'multer'
import { 
  getCharities, 
  getCharity, 
  createCharity, 
  updateCharity, 
  deleteCharity,
  addCharityEvent,
  removeCharityEvent,
  uploadCharityImage
} from '../controllers/charityController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()

const upload = multer({ dest: 'uploads/' })

router.get('/', getCharities)
router.get('/:id', getCharity)
router.post('/', protect, adminOnly, createCharity)
router.put('/:id', protect, adminOnly, updateCharity)
router.delete('/:id', protect, adminOnly, deleteCharity)
router.post('/:id/events', protect, adminOnly, addCharityEvent)
router.delete('/:id/events/:eventId', protect, adminOnly, removeCharityEvent)
router.post('/:id/image', protect, adminOnly, upload.single('image'), uploadCharityImage)

export default router
