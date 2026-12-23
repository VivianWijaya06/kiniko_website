import type { Request, Response, NextFunction } from 'express'
import { getAdminClient } from '../config/supabase.js'
import { httpError } from '../utils/http-error.js'

export function bearerToken(req: Request): string {
    const authorization = req.headers.authorization ?? ''
    return authorization.startsWith('Bearer ')
        ? authorization.slice(7)
        : ''
}

export async function requireKinikoRole(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const token = bearerToken(req)

        if (!token) {
            throw httpError(401, 'Authentication is required.')
        }

        const admin = getAdminClient()

        const { data: authData, error: authError } =
            await admin.auth.getUser(token)

        if (authError || !authData.user) {
            throw httpError(401, 'The access token is invalid or expired.')
        }

        const { data: profile, error: profileError } = await admin
            .from('profiles')
            .select('role')
            .eq('id', authData.user.id)
            .single()

        if (profileError || !profile) {
            throw httpError(403, 'The user profile could not be found.')
        }

        if (!['admin', 'teacher'].includes(profile.role)) {
            throw httpError(403, 'This account does not have access to Kiniko.')
        }

        req.teacher = authData.user
        req.profile = {
            id: authData.user.id,
            username: '',
            role: profile.role,
            name: '',
            short_name: '',
        }

        next()
    } catch (error) {
        next(error)
    }
}