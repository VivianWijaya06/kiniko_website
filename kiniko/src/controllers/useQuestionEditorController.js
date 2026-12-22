import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useQuizSets } from './hooks/useQuizSets'
import { useToast } from './hooks/useToast'
import { resolveEditAccess } from './quizSetAccess'
import { describeQuizSet } from '../models/quizSetModel'
import { createEmptyQuestion, prepareQuestionForSave, validateQuestions } from '../models/questionModel'
import { MAX_QUESTIONS_PER_SET } from '../models/referenceModel'
import { scrollToElement } from '../utils/dom'
import { prepareImageFile } from '../utils/image'

export const EDITOR_MODE = { ADD: 'add', EDIT: 'edit' }

export const questionElementId = (questionId) => `soal-${questionId}`

export function useQuestionEditorController(mode) {
  const { quizSetId } = useParams()
  const { user } = useAuth()
  const { getQuizSet, saveQuestions } = useQuizSets()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const raw = getQuizSet(quizSetId)
  const access = resolveEditAccess(raw, user)
  const quizSet = raw ? describeQuizSet(raw, user.id) : null
  const optionCount = quizSet?.mode.optionCount ?? 4

  const [questions, setQuestions] = useState(() => {
    const existing = raw?.questions ?? []
    return existing.length > 0 ? existing : [createEmptyQuestion()]
  })
  const [initialSnapshot] = useState(() => JSON.stringify(questions))
  const [checkedIds, setCheckedIds] = useState([])
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [pendingLeave, setPendingLeave] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const errors = validateQuestions(
    questions.filter((question) => checkedIds.includes(question.id)),
    optionCount,
  )
  const isDirty = JSON.stringify(questions) !== initialSnapshot
  const canAddMore = questions.length < MAX_QUESTIONS_PER_SET
  const detailPath = `/quiz-set/${quizSetId}`

  const updateQuestion = (questionId, changes) =>
    setQuestions((current) =>
      current.map((question) => (question.id === questionId ? { ...question, ...changes } : question)),
    )

  const updateOption = (questionId, optionIndex, changes) =>
    setQuestions((current) =>
      current.map((question) => {
        if (question.id !== questionId) return question
        const options = question.options.map((option, index) =>
          index === optionIndex ? { ...option, ...changes } : option,
        )
        return { ...question, options }
      }),
    )

  const changeQuestionText = (questionId, text) => updateQuestion(questionId, { text })
  const changeOptionText = (questionId, optionIndex, text) => updateOption(questionId, optionIndex, { text })
  const chooseCorrectAnswer = (questionId, correctIndex) => updateQuestion(questionId, { correctIndex })

  const pickImage = async (file, apply) => {
    if (!file) return
    try {
      apply(await prepareImageFile(file))
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  const setQuestionImage = (questionId, file) => pickImage(file, (image) => updateQuestion(questionId, { image }))
  const removeQuestionImage = (questionId) => updateQuestion(questionId, { image: null })

  const setOptionImage = (questionId, optionIndex, file) =>
    pickImage(file, (image) => updateOption(questionId, optionIndex, { image }))
  const removeOptionImage = (questionId, optionIndex) => updateOption(questionId, optionIndex, { image: null })

  const addQuestion = () => {
    if (!canAddMore) {
      showToast(`Satu quiz set maksimal berisi ${MAX_QUESTIONS_PER_SET} soal.`, 'error')
      return
    }
    const question = createEmptyQuestion()
    setQuestions((current) => [...current, question])
    scrollToElement(questionElementId(question.id), { focusSelector: 'textarea' })
  }

  const requestDeleteQuestion = (questionId) => setDeleteTargetId(questionId)
  const cancelDeleteQuestion = () => setDeleteTargetId(null)
  const confirmDeleteQuestion = () => {
    setQuestions((current) => current.filter((question) => question.id !== deleteTargetId))
    setDeleteTargetId(null)
    showToast('Soal dihapus.', 'info')
  }

  const leaveTo = (path, state) => navigate(path, { state })

  const requestLeave = (path, state) => {
    if (isSaving) return
    if (isDirty) {
      setPendingLeave({ path, state })
      return
    }
    leaveTo(path, state)
  }

  const cancel = () => requestLeave(detailPath)
  const editInfo = () => requestLeave(`${detailPath}/ubah`, { returnTo: `${detailPath}/soal/${mode}` })

  const stayOnPage = () => setPendingLeave(null)
  const discardAndLeave = () => {
    const target = pendingLeave
    setPendingLeave(null)
    leaveTo(target.path, target.state)
  }

  const save = async () => {
    if (isSaving) return
    const validation = validateQuestions(questions, optionCount)
    const invalidIds = Object.keys(validation)
    if (invalidIds.length > 0) {
      setCheckedIds(questions.map((question) => question.id))
      showToast(`Masih ada ${invalidIds.length} soal yang belum lengkap.`, 'error')
      scrollToElement(questionElementId(invalidIds[0]))
      return
    }

    const prepared = questions.map((question) => prepareQuestionForSave(question, optionCount))
    setIsSaving(true)
    try {
      await saveQuestions(quizSetId, prepared)
    } catch (error) {
      showToast(`Soal gagal disimpan: ${error.message}`, 'error')
      setIsSaving(false)
      return
    }
    setIsSaving(false)
    if (prepared.length > 0) {
      showToast(`${prepared.length} soal tersimpan di “${quizSet.title}”.`, 'success', {
        title: mode === EDITOR_MODE.ADD ? 'Soal berhasil dibuat!' : 'Soal berhasil disimpan!',
      })
    } else {
      showToast(`Semua soal di “${quizSet.title}” sudah dihapus.`, 'success', { title: 'Perubahan disimpan' })
    }
    navigate(detailPath)
  }

  return {
    access,
    mode,
    quizSet,
    optionCount,
    questions,
    errors,
    maxQuestions: MAX_QUESTIONS_PER_SET,
    canAddMore,
    isSaving,
    canSave: mode === EDITOR_MODE.EDIT || questions.length > 0,
    isDeleteOpen: deleteTargetId !== null,
    isLeaveOpen: pendingLeave !== null,
    changeQuestionText,
    changeOptionText,
    chooseCorrectAnswer,
    setQuestionImage,
    removeQuestionImage,
    setOptionImage,
    removeOptionImage,
    addQuestion,
    requestDeleteQuestion,
    cancelDeleteQuestion,
    confirmDeleteQuestion,
    cancel,
    editInfo,
    stayOnPage,
    discardAndLeave,
    save,
  }
}
