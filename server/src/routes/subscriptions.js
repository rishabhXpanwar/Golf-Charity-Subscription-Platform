import { Router } from 'express'
import { 
  createSubscription, 
  handleWebhook, 
  getSubscriptionStatus, 
  cancelSubscription,
  verifySubscription
} from '../controllers/subscriptionController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.post('/create', protect, createSubscription)
router.post('/verify', protect, verifySubscription)
router.post('/webhook', handleWebhook)
router.get('/status', protect, getSubscriptionStatus)
router.post('/cancel', protect, cancelSubscription)

export default router
