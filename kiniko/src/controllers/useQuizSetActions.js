import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useQuizSets } from './hooks/useQuizSets'
import { useToast } from './hooks/useToast'
import { getClassroomDevice, sendQuizSetToDevice } from '../models/deviceModel'

export function useQuizSetActions({ onDeleted } = {}) {
  const { markSent, deleteQuizSet } = useQuizSets()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [sendTarget, setSendTarget] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const device = getClassroomDevice()

  const viewQuestions = (quizSet) => navigate(`/quiz-set/${quizSet.id}`)
  const editInfo = (quizSet) => navigate(`/quiz-set/${quizSet.id}/ubah`)
  const editQuestions = (quizSet) =>
    navigate(`/quiz-set/${quizSet.id}/soal/${quizSet.questionCount > 0 ? 'edit' : 'tambah'}`)

  const openSend = (quizSet) => {
    if (quizSet.questionCount === 0) {
      showToast('Tambahkan soal dulu sebelum mengirim quiz set.', 'error')
      return
    }
    if (quizSet.needsReviewCount > 0) {
      showToast(`Lengkapi kunci jawaban pada ${quizSet.needsReviewCount} soal sebelum mengirim.`, 'error')
      return
    }
    setSendTarget(quizSet)
  }

  const closeSend = () => {
    if (!isSending) setSendTarget(null)
  }

  const confirmSend = async () => {
    if (!sendTarget) return
    setIsSending(true)
    try {
      const result = await sendQuizSetToDevice(sendTarget)
      markSent(sendTarget.id, result.sentAt)
      showToast(`“${sendTarget.title}” terkirim ke ${device.brand}.`)
      setSendTarget(null)
    } catch (error) {
      showToast(error.message, 'error')
    } finally {
      setIsSending(false)
    }
  }

  const requestDelete = (quizSet) => setDeleteTarget(quizSet)
  const cancelDelete = () => setDeleteTarget(null)
  const confirmDelete = () => {
    if (!deleteTarget) return
    const deleted = deleteTarget
    if (deleteQuizSet(deleted.id)) {
      showToast(`Quiz set “${deleted.title}” dihapus.`, 'info')
      onDeleted?.(deleted)
    } else {
      showToast('Quiz set gagal dihapus. Coba lagi.', 'error')
    }
    setDeleteTarget(null)
  }

  return {
    device,
    viewQuestions,
    editInfo,
    editQuestions,
    send: { target: sendTarget, isSending, open: openSend, close: closeSend, confirm: confirmSend },
    remove: { target: deleteTarget, request: requestDelete, cancel: cancelDelete, confirm: confirmDelete },
  }
}
