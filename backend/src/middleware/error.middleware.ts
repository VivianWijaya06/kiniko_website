import type { Request, Response, NextFunction } from 'express'

export function errorMiddleware(
    error: any,
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    if (res.headersSent) {
        next(error)
        return
    }

    const status = Number(error.status) || 500

    if (status >= 500) {
        console.error(error)
    }

    res.status(status).json({
        error: status >= 500
            ? 'The server could not complete the request.'
            : error.message,
    })
}