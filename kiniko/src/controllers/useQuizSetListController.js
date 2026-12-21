import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useQuizSetActions } from './useQuizSetActions'
import { describeQuizSet, filterQuizSets } from '../models/quizSetModel'
import { SUBJECTS } from '../models/referenceModel'
import { getTeachers } from '../models/userModel'

export function useQuizSetListController() {
  const { user } = useAuth()
  const { quizSets } = useQuizSets()
  const actions = useQuizSetActions()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [teacherId, setTeacherId] = useState('')

  const subjectOptions = [
    { value: '', label: 'Semua mata pelajaran' },
    ...SUBJECTS.map((subject) => ({ value: subject.id, label: subject.label })),
  ]
  const teacherOptions = [
    { value: '', label: 'Semua guru' },
    ...getTeachers().map((teacher) => ({
      value: teacher.id,
      label: teacher.id === user.id ? `${teacher.shortName} (kamu)` : teacher.shortName,
    })),
  ]

  const results = filterQuizSets(quizSets, { query, subjectId, teacherId }).map((quizSet) =>
    describeQuizSet(quizSet, user.id),
  )
  const hasActiveFilters = Boolean(query.trim() || subjectId || teacherId)

  const resetFilters = () => {
    setQuery('')
    setSubjectId('')
    setTeacherId('')
  }

  return {
    query,
    subjectId,
    teacherId,
    subjectOptions,
    teacherOptions,
    results,
    totalCount: quizSets.length,
    hasActiveFilters,
    setQuery,
    setSubjectId,
    setTeacherId,
    resetFilters,
    createQuizSet: () => navigate('/quiz-set/baru'),
    actions,
  }
}
