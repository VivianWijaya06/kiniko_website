import { Router } from 'express'
import { sendQuizSetController, getDeliveryBatchController, acknowledgeDeliveryController, failDeliveryController } from '../controllers/delivery.controller.js'
import { requireKinikoRole } from '../middleware/auth.middleware.js'
import { requireDevice } from '../middleware/device.middleware.js'

const router = Router()

router.post('/quiz-sets/:quizSetId/send', requireKinikoRole, sendQuizSetController)
router.get('/delivery-batches/:batchId', requireKinikoRole, getDeliveryBatchController)
router.post('/device/deliveries/:deliveryId/ack', requireDevice, acknowledgeDeliveryController)
router.post('/device/deliveries/:deliveryId/fail', requireDevice, failDeliveryController)

export default router