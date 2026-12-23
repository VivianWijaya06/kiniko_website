import { Router } from 'express'
import { listTeachersController, createTeacherController } from '../controllers/teacher.controller.js'
import { requireKinikoRole } from '../middleware/auth.middleware.js'
import { requireAdmin } from '../middleware/admin.middleware.js'

const router = Router()

router.get('/', requireKinikoRole, listTeachersController)
router.post('/', requireKinikoRole, requireAdmin, createTeacherController)

export default router