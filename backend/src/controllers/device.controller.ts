import type { Request, Response, NextFunction } from 'express'
import { listConnectedDevices, recordDeviceHeartbeat } from '../services/device.service.js'

export async function listDevicesController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await listConnectedDevices())
    } catch (error) {
        next(error)
    }
}

export async function deviceHeartbeatController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await recordDeviceHeartbeat(req.device.id))
    } catch (error) {
        next(error)
    }
}