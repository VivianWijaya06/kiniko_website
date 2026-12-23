import type { Request, Response, NextFunction } from 'express'
import { sendQuizSet, getDeliveryBatch, getNextDeviceDelivery, recordDeliveryAcknowledgement, recordDeliveryFailure } from '../services/delivery.service.js'

function getParam(req: Request, name: string): string {
    return req.params[name] as string
}

export async function sendQuizSetController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const result = await sendQuizSet(getParam(req, 'quizSetId'), req.teacher.id)
        res.status(202).json(result)
    } catch (error) {
        next(error)
    }
}

export async function getDeliveryBatchController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await getDeliveryBatch(getParam(req, 'batchId'), req.teacher.id))
    } catch (error) {
        next(error)
    }
}

export async function getNextDeviceDeliveryController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await getNextDeviceDelivery(req.device.id))
    } catch (error) {
        next(error)
    }
}

export async function acknowledgeDeliveryController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await recordDeliveryAcknowledgement(
            getParam(req, 'deliveryId'),
            req.device.id,
        ))
    } catch (error) {
        next(error)
    }
}

export async function failDeliveryController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await recordDeliveryFailure(
            getParam(req, 'deliveryId'),
            req.device.id,
            req.body?.message,
        ))
    } catch (error) {
        next(error)
    }
}