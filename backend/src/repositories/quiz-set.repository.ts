import { getAdminClient } from '../config/supabase.js'
import { checkSupabase } from '../utils/supabase-error.js'
import { httpError } from '../utils/http-error.js'

export async function findQuizSet(quizSetId: string) {
    const admin = getAdminClient()

    const quizSet = checkSupabase(
        await admin
            .from('quiz_sets')
            .select('*')
            .eq('id', quizSetId)
            .maybeSingle()
    )

    if (!quizSet) {
        throw httpError(404, 'Quiz set not found.')
    }

    return quizSet
}

export async function findOwnedQuizSet(
    quizSetId: string,
    teacherId: string
) {
    const quizSet = await findQuizSet(quizSetId)

    if (quizSet.user_id !== teacherId) {
        throw httpError(403, 'Only the owner can change this quiz set.')
    }

    return quizSet
}

export async function listQuizSets() {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_sets')
            .select('*')
            .order('updated_at', { ascending: false })
    )
}

export async function createQuizSet(
    values: {
        title: string
        subject_id: string
        grade_id: string
        mode_id: string
        user_id: string
    }
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_sets')
            .insert(values)
            .select('*')
            .single()
    )
}

export async function updateQuizSetMetadata(
    quizSetId: string,
    teacherId: string,
    values: {
        title: string
        subject_id: string
        grade_id: string
        mode_id: string
    }
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin.rpc('update_quiz_set_metadata', {
            p_teacher_id: teacherId,
            p_quiz_set_id: quizSetId,
            p_title: values.title,
            p_subject_id: values.subject_id,
            p_grade_id: values.grade_id,
            p_mode_id: values.mode_id,
        })
    )
}

export async function deleteQuizSet(quizSetId: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_sets')
            .delete()
            .eq('id', quizSetId)
    )
}