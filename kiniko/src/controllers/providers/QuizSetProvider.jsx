import { useMemo, useState } from 'react'
import { QuizSetContext } from '../context/QuizSetContext'
import {
  createQuizSet,
  findQuizSet,
  loadQuizSets,
  markQuizSetSent,
  persistQuizSets,
  removeQuizSet,
  replaceQuestions,
  sortByLatest,
  updateQuizSetInfo,
} from '../../models/quizSetModel'

export function QuizSetProvider({ children }) {
  const [quizSets, setQuizSets] = useState(loadQuizSets)

  const value = useMemo(() => {
    const commit = (next) => {
      const saved = persistQuizSets(next)
      if (saved) setQuizSets(next)
      return saved
    }

    return {
      quizSets: sortByLatest(quizSets),
      getQuizSet: (quizSetId) => findQuizSet(quizSets, quizSetId),
      createQuizSet(form, teacherId) {
        const result = createQuizSet(quizSets, form, teacherId)
        return commit(result.quizSets) ? result.quizSet : null
      },
      updateQuizSetInfo: (quizSetId, form) => commit(updateQuizSetInfo(quizSets, quizSetId, form)),
      saveQuestions: (quizSetId, questions) => commit(replaceQuestions(quizSets, quizSetId, questions)),
      markSent: (quizSetId, sentAt) => commit(markQuizSetSent(quizSets, quizSetId, sentAt)),
      deleteQuizSet: (quizSetId) => commit(removeQuizSet(quizSets, quizSetId)),
    }
  }, [quizSets])

  return <QuizSetContext.Provider value={value}>{children}</QuizSetContext.Provider>
}
