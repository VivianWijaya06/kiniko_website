import { useNavigate, useParams } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useQuizSetActions } from './useQuizSetActions'
import { describeQuizSet } from '../models/quizSetModel'
import { getActiveOptions, hasValidAnswerKey } from '../models/questionModel'

export function useQuizSetDetailController() {
  const { quizSetId } = useParams()
  const { user } = useAuth()
  const { getQuizSet, loading } = useQuizSets()
  const navigate = useNavigate()
  const actions = useQuizSetActions({ onDeleted: () => navigate('/quiz-set', { replace: true }) })

  const raw = getQuizSet(quizSetId)
  const quizSet = raw ? describeQuizSet(raw, user.id) : null
  const optionCount = quizSet?.mode.optionCount ?? 0

  const questions = (quizSet?.questions ?? []).map((question, index) => ({
    ...question,
    number: index + 1,
    activeOptions: getActiveOptions(question, optionCount),
    hasAnswerKey: hasValidAnswerKey(question, optionCount),
  }))

  return {
    loading,
    quizSet,
    questions,
    goBack: () => navigate('/quiz-set'),
    addQuestions: () => navigate(`/quiz-set/${quizSetId}/soal/tambah`),
    actions,
  }
}
