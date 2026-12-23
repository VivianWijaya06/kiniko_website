import { getAdminClient } from '../config/supabase.js'
import { checkSupabase } from '../utils/supabase-error.js'

export async function listQuestionsByQuizSet(quizSetId: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('questions')
            .select('*')
            .eq('quiz_id', quizSetId)
            .order('display_order')
    )
}

export async function replaceQuestions(
    quizSetId: string,
    teacherId: string,
    questions: Record<string, unknown>[]
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin.rpc('replace_quiz_questions', {
            p_teacher_id: teacherId,
            p_quiz_set_id: quizSetId,
            p_questions: questions,
        })
    )
}