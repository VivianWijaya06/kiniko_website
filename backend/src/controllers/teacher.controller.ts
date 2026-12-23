import type { Request, Response, NextFunction } from 'express'
import { listTeachers, createTeacher } from '../services/teacher.service.js'

export async function listTeachersController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const teachers = await listTeachers()
        res.json(teachers)
    } catch (error) {
        next(error)
    }
}

export async function createTeacherController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const teacher = await createTeacher(req.body)
        res.status(201).json(teacher)
    } catch (error) {
        next(error)
    }
}