import type { Request, Response, NextFunction } from 'express'
import { login, getMe, requestPasswordRecovery } from '../services/auth.service.js'

export async function loginController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const result = await login(req.body?.username, req.body?.password)
        res.json(result)
    } catch (error) {
        next(error)
    }
}

export async function getMeController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const result = await getMe(req.teacher, req.profile.role)
        res.json(result)
    } catch (error) {
        next(error)
    }
}

export async function passwordRecoveryController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const origin = req.get('origin') ?? undefined
        const result = await requestPasswordRecovery(
            req.body?.identifier,
            origin,
        )
        res.json(result)
    } catch (error) {
        next(error)
    }
}