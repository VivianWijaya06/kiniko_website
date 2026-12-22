import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useToast } from './hooks/useToast'
import { ACCESS, resolveEditAccess } from './quizSetAccess'
import { EMPTY_QUIZ_SET_FORM, toQuizSetForm, validateQuizSetForm } from '../models/quizSetModel'
import { hasValidAnswerKey } from '../models/questionModel'
import { GAME_MODES, GRADE_OPTIONS, SUBJECTS, getGrade, getOptionCount } from '../models/referenceModel'

export function useQuizSetFormController() {
  const { quizSetId } = useParams()
  const isEditMode = Boolean(quizSetId)

  const { user } = useAuth()
  const { getQuizSet, createQuizSet, updateQuizSetInfo } = useQuizSets()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const quizSet = isEditMode ? getQuizSet(quizSetId) : null
  const access = isEditMode ? resolveEditAccess(quizSet, user) : ACCESS.READY

  const [form, setForm] = useState(() => (quizSet ? toQuizSetForm(quizSet) : EMPTY_QUIZ_SET_FORM))
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Quiz set lama yang memakai kelas di luar pilihan aktif tetap menampilkan kelas aslinya.
  const legacyGrade =
    quizSet && !GRADE_OPTIONS.some((grade) => grade.id === quizSet.gradeId) ? getGrade(quizSet.gradeId) : null
  const grades = legacyGrade?.id ? [legacyGrade, ...GRADE_OPTIONS] : GRADE_OPTIONS

  const errors = hasSubmitted ? validateQuizSetForm(form) : {}
  const returnTo = location.state?.returnTo ?? (isEditMode ? `/quiz-set/${quizSetId}` : '/quiz-set')

  const affectedQuestionCount =
    quizSet && form.modeId
      ? quizSet.questions.filter(
          (question) =>
            hasValidAnswerKey(question, getOptionCount(quizSet.modeId)) &&
            !hasValidAnswerKey(question, getOptionCount(form.modeId)),
        ).length
      : 0

  const updateField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const handleInputChange = (event) => updateField(event.target.name, event.target.value)
  const selectMode = (modeId) => updateField('modeId', modeId)

  const handleCancel = () => navigate(returnTo)

  const handleSubmit = async (event) => {
    event?.preventDefault()
    if (isSaving) return
    setHasSubmitted(true)
    const validation = validateQuizSetForm(form)
    if (Object.keys(validation).length > 0) {
      showToast('Lengkapi data quiz set yang wajib diisi.', 'error')
      return
    }

    setIsSaving(true)
    try {
      if (isEditMode) {
        await updateQuizSetInfo(quizSetId, form)
        showToast(`Informasi “${form.title.trim()}” sudah diperbarui.`, 'success', { title: 'Perubahan disimpan!' })
        navigate(returnTo)
        return
      }

      const created = await createQuizSet(form)
      showToast(`“${created.title}” siap. Yuk, tambahkan soalnya!`, 'success', { title: 'Quiz set berhasil dibuat!' })
      navigate(`/quiz-set/${created.id}/soal/tambah`, { replace: true })
    } catch (error) {
      showToast(`Quiz set gagal disimpan: ${error.message}`, 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return {
    access,
    isEditMode,
    isSaving,
    form,
    errors,
    teacherName: user.name,
    subjects: SUBJECTS,
    grades,
    gameModes: GAME_MODES,
    affectedQuestionCount,
    handleInputChange,
    selectMode,
    handleCancel,
    handleSubmit,
  }
}
