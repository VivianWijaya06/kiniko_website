import { findQuizSet, findOwnedQuizSet, listQuizSets, createQuizSet as insertQuizSet, updateQuizSetMetadata, deleteQuizSet } from '../repositories/quiz-set.repository.js'
import { listQuestionsByQuizSet, replaceQuestions } from '../repositories/question.repository.js'
import { findTeacherProfiles } from '../repositories/profile.repository.js'
import { loadLastSentTimes } from '../repositories/delivery.repository.js'
import { getAdminClient } from '../config/supabase.js'
import { httpError } from '../utils/http-error.js'
import { checkSupabase } from '../utils/supabase-error.js'

const subjectIds = new Set([
    'matematika',
    'ipa',
    'ips',
    'bahasa-indonesia',
    'bahasa-inggris',
])

const gradeIds = new Set([
    'kelas-1',
    'kelas-2',
    'kelas-3',
    'kelas-4',
    'kelas-5',
    'kelas-6',
])

const modeOptionCounts = new Map([
    ['bubble-grab', 4],
    ['move-jump', 2],
])

export function validateQuizSetForm(body: any) {
    const { title, subjectId, gradeId, modeId } = body ?? {}

    if (
        typeof title !== 'string' ||
        title.trim().length < 3 ||
        title.trim().length > 60
    ) {
        throw httpError(400, 'Quiz set title must be between 3 and 60 characters.')
    }

    if (!subjectIds.has(subjectId)) {
        throw httpError(400, 'Choose a supported subject.')
    }

    if (!gradeIds.has(gradeId)) {
        throw httpError(400, 'Choose a supported grade.')
    }

    if (!modeOptionCounts.has(modeId)) {
        throw httpError(400, 'Choose a supported game mode.')
    }
}

export function validateQuestions(questions: any, modeId: string) {
    if (!Array.isArray(questions) || questions.length > 15) {
        throw httpError(400, 'A quiz set must contain no more than 15 questions.')
    }

    const optionCount = modeOptionCounts.get(modeId)

    if (!optionCount) {
        throw httpError(400, 'Choose a supported game mode.')
    }

    for (const question of questions) {
        if (
            !question ||
            typeof question !== 'object' ||
            Array.isArray(question) ||
            typeof question.id !== 'string' ||
            (question.text !== undefined &&
                question.text !== null &&
                typeof question.text !== 'string') ||
            (question.image !== undefined &&
                question.image !== null &&
                typeof question.image !== 'string') ||
            !Array.isArray(question.options) ||
            question.options.length !== optionCount ||
            (question.timeDuration !== undefined &&
                (!Number.isInteger(question.timeDuration) || question.timeDuration < 1))
        ) {
            throw httpError(400, 'Question data is incomplete or invalid.')
        }

        const hasText = typeof question.text === 'string' && Boolean(question.text.trim())
        const hasImage = typeof question.image === 'string' && Boolean(question.image.trim())

        if (!hasText && !hasImage) {
            throw httpError(400, 'Every question needs text or an image.')
        }

        if (
            question.options.slice(0, optionCount).some((option: any) => {
                if (!option || typeof option !== 'object' || Array.isArray(option)) return true

                if (
                    option.text !== undefined &&
                    option.text !== null &&
                    typeof option.text !== 'string'
                ) return true

                if (
                    option.image !== undefined &&
                    option.image !== null &&
                    typeof option.image !== 'string'
                ) return true

                const hasText = typeof option.text === 'string' && Boolean(option.text.trim())
                const hasImage = typeof option.image === 'string' && Boolean(option.image.trim())

                return !hasText && !hasImage
            })
        ) {
            throw httpError(400, 'Every active answer option needs text or an image.')
        }

        if (
            !Number.isInteger(question.correctIndex) ||
            question.correctIndex < 0 ||
            question.correctIndex >= optionCount
        ) {
            throw httpError(400, 'Choose a correct answer for every question.')
        }
    }
}

export function serializeQuestion(row: any) {
    return {
        id: row.question_id,
        text: row.description ?? '',
        image: row.image,
        options: row.choices,
        correctIndex: row.correct_index,
        timeDuration: row.time_duration,
    }
}

export function serializeQuizSet(
    row: any,
    profile: any,
    questionRows: any[] = [],
    lastSentAt: string | null = null
) {
    return {
        id: row.id,
        title: row.title,
        subjectId: row.subject_id,
        gradeId: row.grade_id,
        modeId: row.mode_id,
        teacherId: row.user_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        lastSentAt,
        questions: questionRows.map(serializeQuestion),
        teacherName: profile?.short_name ?? profile?.name ?? 'Guru',
        owner: profile
            ? {
                id: profile.id,
                name: profile.name,
                shortName: profile.short_name,
            }
            : null,
    }
}

export async function serializeQuizSets(rows: any[]) {
    if (rows.length === 0) return []

    const userIds = [...new Set(rows.map((row) => row.user_id))]
    const quizIds = rows.map((row) => row.id)

    const [profiles, questionResult, lastSentTimes] = await Promise.all([
        findTeacherProfiles(userIds),
        getAdminClient()
            .from('questions')
            .select('*')
            .in('quiz_id', quizIds)
            .order('display_order'),
        loadLastSentTimes(quizIds),
    ])
    const profileById = new Map(
        (profiles ?? []).map((profile) => [profile.id, profile])
    )

    const questionRows = checkSupabase(questionResult)
    const questionsByQuizId = new Map<string, any[]>()

    for (const question of questionRows ?? []) {
        const current = questionsByQuizId.get(question.quiz_id) ?? []
        current.push(question)
        questionsByQuizId.set(question.quiz_id, current)
    }

    return rows.map((row) =>
        serializeQuizSet(
            row,
            profileById.get(row.user_id),
            questionsByQuizId.get(row.id) ?? [],
            lastSentTimes.get(row.id) ?? null,
        )
    )
}

export async function serializeQuizSetWithRelations(row: any) {
    const [profileRows, questions, lastSentTimes] = await Promise.all([
        findTeacherProfiles([row.user_id]),
        listQuestionsByQuizSet(row.id),
        loadLastSentTimes([row.id]),
    ])

    const profile = profileRows?.[0] ?? null

    return serializeQuizSet(
        row,
        profile,
        questions ?? [],
        lastSentTimes.get(row.id) ?? null,
    )
}

export async function getQuizSets() {
    const rows = await listQuizSets()
    return serializeQuizSets(rows ?? [])
}

export async function getQuizSet(quizSetId: string) {
    const row = await findQuizSet(quizSetId)
    return serializeQuizSetWithRelations(row)
}

export async function createQuizSet(teacherId: string, body: any) {
    validateQuizSetForm(body)

    const row = await insertQuizSet({
        title: body.title.trim(),
        subject_id: body.subjectId,
        grade_id: body.gradeId,
        mode_id: body.modeId,
        user_id: teacherId,
    })

    return serializeQuizSetWithRelations(row)
}

export async function updateQuizSet(
    quizSetId: string,
    teacherId: string,
    body: any
) {
    const existing = await findOwnedQuizSet(quizSetId, teacherId)

    validateQuizSetForm(body)

    await updateQuizSetMetadata(quizSetId, teacherId, {
        title: body.title.trim(),
        subject_id: body.subjectId,
        grade_id: body.gradeId,
        mode_id: body.modeId,
    })

    const row = await findQuizSet(existing.id)
    return serializeQuizSetWithRelations(row)
}

export async function replaceQuizSetQuestions(
    quizSetId: string,
    teacherId: string,
    body: any
) {
    const existing = await findOwnedQuizSet(quizSetId, teacherId)

    validateQuestions(body?.questions, existing.mode_id)

    const questions = body.questions.map((question: any) => ({
        description: question.text?.trim() || null,
        image: question.image?.trim() || null,
        choices: question.options,
        correct_index: question.correctIndex,
        time_duration: question.timeDuration ?? 60,
    }))

    await replaceQuestions(quizSetId, teacherId, questions)

    const row = await findQuizSet(quizSetId)
    return serializeQuizSetWithRelations(row)
}

export async function removeQuizSet(quizSetId: string, teacherId: string) {
    await findOwnedQuizSet(quizSetId, teacherId)
    await deleteQuizSet(quizSetId)
}
