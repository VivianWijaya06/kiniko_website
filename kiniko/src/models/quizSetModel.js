import { SEED_QUIZ_SETS } from './data/seedQuizSets'
import { getGameMode, getGrade, getOptionCount, getSubject } from './referenceModel'
import { hasValidAnswerKey, normalizeQuestion } from './questionModel'
import { getTeacherById } from './userModel'
import { createId } from '../utils/id'
import { readStorage, writeStorage } from '../utils/storage'

const STORAGE_KEY = 'quiz-sets-v1'

function normalizeQuizSet(quizSet) {
  return { ...quizSet, questions: quizSet.questions.map(normalizeQuestion) }
}

export function loadQuizSets() {
  const stored = readStorage(STORAGE_KEY, null)
  return (stored ?? SEED_QUIZ_SETS).map(normalizeQuizSet)
}

export function persistQuizSets(quizSets) {
  return writeStorage(STORAGE_KEY, quizSets)
}

export function sortByLatest(quizSets) {
  return [...quizSets].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
}

export function findQuizSet(quizSets, quizSetId) {
  return quizSets.find((quizSet) => quizSet.id === quizSetId) ?? null
}

export function filterQuizSets(quizSets, { query = '', subjectId = '', teacherId = '' }) {
  const keyword = query.trim().toLowerCase()
  return quizSets.filter((quizSet) => {
    const matchesSubject = !subjectId || quizSet.subjectId === subjectId
    const matchesTeacher = !teacherId || quizSet.teacherId === teacherId
    if (!matchesSubject || !matchesTeacher) return false
    if (!keyword) return true

    const searchable = [
      quizSet.title,
      getSubject(quizSet.subjectId).label,
      getGrade(quizSet.gradeId).label,
      getGameMode(quizSet.modeId).label,
      getTeacherById(quizSet.teacherId)?.shortName,
    ]
      .join(' ')
      .toLowerCase()
    return searchable.includes(keyword)
  })
}

export function countQuestionsNeedingReview(quizSet) {
  const optionCount = getOptionCount(quizSet.modeId)
  return quizSet.questions.filter((question) => !hasValidAnswerKey(question, optionCount)).length
}

export function getQuizSetStats(quizSets) {
  return {
    quizSetCount: quizSets.length,
    questionCount: quizSets.reduce((total, quizSet) => total + quizSet.questions.length, 0),
  }
}

export function describeQuizSet(quizSet, currentUserId) {
  const teacher = getTeacherById(quizSet.teacherId)
  return {
    ...quizSet,
    subject: getSubject(quizSet.subjectId),
    grade: getGrade(quizSet.gradeId),
    mode: getGameMode(quizSet.modeId),
    teacherName: teacher?.shortName ?? 'Guru',
    isOwner: quizSet.teacherId === currentUserId,
    questionCount: quizSet.questions.length,
    needsReviewCount: countQuestionsNeedingReview(quizSet),
  }
}

export const EMPTY_QUIZ_SET_FORM = { title: '', subjectId: '', gradeId: '', modeId: '' }

export function toQuizSetForm(quizSet) {
  return {
    title: quizSet.title,
    subjectId: quizSet.subjectId,
    gradeId: quizSet.gradeId,
    modeId: quizSet.modeId,
  }
}

export function validateQuizSetForm(form) {
  const errors = {}
  const title = form.title.trim()
  if (!title) errors.title = 'Nama quiz set wajib diisi.'
  else if (title.length < 3) errors.title = 'Nama quiz set minimal 3 karakter.'
  else if (title.length > 60) errors.title = 'Nama quiz set maksimal 60 karakter.'
  if (!form.subjectId) errors.subjectId = 'Pilih mata pelajaran.'
  if (!form.gradeId) errors.gradeId = 'Pilih kelas.'
  if (!form.modeId) errors.modeId = 'Pilih mode permainan.'
  return errors
}

export function createQuizSet(quizSets, form, teacherId) {
  const now = new Date().toISOString()
  const quizSet = {
    id: createId('qs'),
    title: form.title.trim(),
    subjectId: form.subjectId,
    gradeId: form.gradeId,
    modeId: form.modeId,
    teacherId,
    createdAt: now,
    updatedAt: now,
    lastSentAt: null,
    questions: [],
  }
  return { quizSets: [quizSet, ...quizSets], quizSet }
}

export function updateQuizSetInfo(quizSets, quizSetId, form) {
  const optionCount = getOptionCount(form.modeId)
  return quizSets.map((quizSet) => {
    if (quizSet.id !== quizSetId) return quizSet
    return {
      ...quizSet,
      title: form.title.trim(),
      subjectId: form.subjectId,
      gradeId: form.gradeId,
      modeId: form.modeId,
      updatedAt: new Date().toISOString(),
      questions: quizSet.questions.map((question) =>
        hasValidAnswerKey(question, optionCount) ? question : { ...question, correctIndex: null },
      ),
    }
  })
}

export function replaceQuestions(quizSets, quizSetId, questions) {
  return quizSets.map((quizSet) =>
    quizSet.id === quizSetId ? { ...quizSet, questions, updatedAt: new Date().toISOString() } : quizSet,
  )
}

export function markQuizSetSent(quizSets, quizSetId, sentAt) {
  return quizSets.map((quizSet) => (quizSet.id === quizSetId ? { ...quizSet, lastSentAt: sentAt } : quizSet))
}

export function removeQuizSet(quizSets, quizSetId) {
  return quizSets.filter((quizSet) => quizSet.id !== quizSetId)
}
