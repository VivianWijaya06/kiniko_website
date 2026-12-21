import { useEffect, useMemo, useState } from 'react'
import { QuizSetContext } from '../context/QuizSetContext'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { api } from '../../services/api'
import { sortByLatest } from '../../models/quizSetModel'

export function QuizSetProvider({ children }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [quizSets, setQuizSets] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loadedUserId, setLoadedUserId] = useState(null)

  useEffect(() => {
    if (!user) return undefined
    let active = true
    Promise.all([api.getQuizSets(), api.getTeachers()])
      .then(([sets, teacherList]) => {
        if (!active) return
        setQuizSets(sets)
        setTeachers(teacherList)
        setLoadedUserId(user.id)
      })
      .catch((error) => {
        if (!active) return
        setQuizSets([])
        setTeachers([])
        setLoadedUserId(user.id)
        showToast(`Data gagal dimuat: ${error.message}`, 'error')
      })

    return () => {
      active = false
    }
  }, [user, showToast])

  const visibleQuizSets = useMemo(
    () => (loadedUserId === user?.id ? quizSets : []),
    [loadedUserId, quizSets, user?.id],
  )
  const visibleTeachers = useMemo(
    () => (loadedUserId === user?.id ? teachers : []),
    [loadedUserId, teachers, user?.id],
  )
  const loading = Boolean(user && loadedUserId !== user.id)

  const value = useMemo(() => {
    const replaceQuizSet = (updated) => {
      setQuizSets((current) =>
        sortByLatest([updated, ...current.filter((quizSet) => quizSet.id !== updated.id)]),
      )
      return updated
    }

    return {
      quizSets: sortByLatest(visibleQuizSets),
      teachers: visibleTeachers,
      loading,
      getQuizSet: (quizSetId) => visibleQuizSets.find((quizSet) => quizSet.id === quizSetId) ?? null,
      async createQuizSet(form) {
        return replaceQuizSet(await api.createQuizSet(form))
      },
      async updateQuizSetInfo(quizSetId, form) {
        return replaceQuizSet(await api.updateQuizSet(quizSetId, form))
      },
      async saveQuestions(quizSetId, questions) {
        return replaceQuizSet(await api.saveQuestions(quizSetId, questions))
      },
      markSent(quizSetId, sentAt) {
        setQuizSets((current) =>
          current.map((quizSet) => (quizSet.id === quizSetId ? { ...quizSet, lastSentAt: sentAt } : quizSet)),
        )
      },
      async deleteQuizSet(quizSetId) {
        await api.deleteQuizSet(quizSetId)
        setQuizSets((current) => current.filter((quizSet) => quizSet.id !== quizSetId))
        return true
      },
    }
  }, [visibleQuizSets, visibleTeachers, loading])

  return <QuizSetContext.Provider value={value}>{children}</QuizSetContext.Provider>
}
