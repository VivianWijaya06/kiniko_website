import { useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useQuizSetActions } from './useQuizSetActions'
import { describeQuizSet, getQuizSetStats } from '../models/quizSetModel'
import { formatLongDate, getGreeting } from '../utils/format'

const RECENT_LIMIT = 3

export function useDashboardController() {
  const { user } = useAuth()
  const { quizSets } = useQuizSets()
  const actions = useQuizSetActions()
  const navigate = useNavigate()

  const stats = getQuizSetStats(quizSets)
  const ownQuizSetCount = quizSets.filter((quizSet) => quizSet.teacherId === user.id).length
  const recentQuizSets = quizSets.slice(0, RECENT_LIMIT).map((quizSet) => describeQuizSet(quizSet, user.id))

  return {
    user,
    greeting: getGreeting(),
    today: formatLongDate(),
    stats: { ...stats, ownQuizSetCount },
    recentQuizSets,
    hasQuizSets: quizSets.length > 0,
    createQuizSet: () => navigate('/quiz-set/baru'),
    actions,
  }
}
