import { Router } from 'express'
import { listDevicesController, deviceHeartbeatController } from '../controllers/device.controller.js'
import { getNextDeviceDeliveryController } from '../controllers/delivery.controller.js'
import { requireKinikoRole } from '../middleware/auth.middleware.js'
import { requireDevice } from '../middleware/device.middleware.js'

const router = Router()

router.get('/devices', requireKinikoRole, listDevicesController)
router.post('/device/heartbeat', requireDevice, deviceHeartbeatController)
router.get('/device/deliveries/next', requireDevice, getNextDeviceDeliveryController)

export default router