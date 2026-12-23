import type { Request, Response, NextFunction } from 'express'
import { getQuizSets, getQuizSet, createQuizSet, updateQuizSet, replaceQuizSetQuestions, removeQuizSet } from '../services/quiz-set.service.js'

function getQuizSetId(req: Request): string {
    return req.params.quizSetId as string
}

export async function listQuizSetsController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await getQuizSets())
    } catch (error) {
        next(error)
    }
}

export async function getQuizSetController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await getQuizSet(getQuizSetId(req)))
    } catch (error) {
        next(error)
    }
}

export async function createQuizSetController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.status(201).json(await createQuizSet(req.teacher.id, req.body))
    } catch (error) {
        next(error)
    }
}

export async function updateQuizSetController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await updateQuizSet(
            getQuizSetId(req),
            req.teacher.id,
            req.body,
        ))
    } catch (error) {
        next(error)
    }
}

export async function replaceQuizSetQuestionsController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        res.json(await replaceQuizSetQuestions(
            getQuizSetId(req),
            req.teacher.id,
            req.body?.questions,
        ))
    } catch (error) {
        next(error)
    }
}

export async function deleteQuizSetController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        await removeQuizSet(getQuizSetId(req), req.teacher.id)
        res.status(204).end()
    } catch (error) {
        next(error)
    }
}