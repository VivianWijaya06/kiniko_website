import type { Request, Response, NextFunction } from 'express'
import { getAdminClient } from '../config/supabase.js'
import { hashDeviceToken } from '../utils/device-token.js'
import { httpError } from '../utils/http-error.js'

export async function requireDevice(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const token = req.headers['x-device-token']

        if (typeof token !== 'string' || !token) {
            throw httpError(401, 'Device authentication is required.')
        }

        const tokenHash = hashDeviceToken(token)
        const admin = getAdminClient()

        const { data: device, error } = await admin
            .from('devices')
            .select('id, name, location, brand, enabled')
            .eq('token_hash', tokenHash)
            .eq('enabled', true)
            .single()

        if (error || !device) {
            throw httpError(401, 'The device token is invalid or the device is disabled.')
        }

        req.device = device

        next()
    } catch (error) {
        next(error)
    }
}