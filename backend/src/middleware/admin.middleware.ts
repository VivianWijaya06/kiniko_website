import type { Request, Response, NextFunction } from 'express'
import { httpError } from '../utils/http-error.js'

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (req.profile?.role !== 'admin') {
        next(httpError(403, 'Administrator access is required.'))
        return
    }

    next()
}