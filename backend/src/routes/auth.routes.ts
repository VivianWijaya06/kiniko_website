import { Router } from 'express'
import { loginController, getMeController, passwordRecoveryController } from '../controllers/auth.controller.js'
import { requireKinikoRole } from '../middleware/auth.middleware.js'

const router = Router()

router.post('/auth/login', loginController)
router.get('/me', requireKinikoRole, getMeController)
router.post('/auth/password-recovery', passwordRecoveryController)

export default router