import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useToast } from './hooks/useToast'
import { ACCESS, resolveEditAccess } from './quizSetAccess'
import { EMPTY_QUIZ_SET_FORM, toQuizSetForm, validateQuizSetForm } from '../models/quizSetModel'
import { hasValidAnswerKey } from '../models/questionModel'
import { GAME_MODES, GRADES, SUBJECTS, getOptionCount } from '../models/referenceModel'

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
        showToast('Informasi quiz set diperbarui.')
        navigate(returnTo)
        return
      }

      const created = await createQuizSet(form)
      showToast(`Quiz set “${created.title}” dibuat. Yuk, tambahkan soal!`)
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
    grades: GRADES,
    gameModes: GAME_MODES,
    affectedQuestionCount,
    handleInputChange,
    selectMode,
    handleCancel,
    handleSubmit,
  }
}
