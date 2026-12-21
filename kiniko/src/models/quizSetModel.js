import { getGameMode, getGrade, getOptionCount, getSubject } from './referenceModel'
import { hasValidAnswerKey } from './questionModel'

export function sortByLatest(quizSets) {
  return [...quizSets].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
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
      quizSet.teacherName,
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
  return {
    ...quizSet,
    subject: getSubject(quizSet.subjectId),
    grade: getGrade(quizSet.gradeId),
    mode: getGameMode(quizSet.modeId),
    teacherName: quizSet.teacherName ?? quizSet.owner?.shortName ?? quizSet.owner?.name ?? 'Guru',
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
