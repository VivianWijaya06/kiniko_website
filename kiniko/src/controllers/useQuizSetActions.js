import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useQuizSets } from './hooks/useQuizSets'
import { useToast } from './hooks/useToast'
import { getConnectedDevices, getDeliveryBatch, sendQuizSetToDevices } from '../models/deviceModel'

export function useQuizSetActions({ onDeleted } = {}) {
  const { deleteQuizSet, markSent } = useQuizSets()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [sendTarget, setSendTarget] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [preparingSendId, setPreparingSendId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [devices, setDevices] = useState([])

  useEffect(() => {
    let active = true
    getConnectedDevices()
      .then((connected) => {
        if (active) setDevices(connected)
      })
      .catch((error) => {
        if (active) showToast(`Status layar gagal dimuat: ${error.message}`, 'error')
      })
    return () => {
      active = false
    }
  }, [showToast])

  const viewQuestions = (quizSet) => navigate(`/quiz-set/${quizSet.id}`)
  const editInfo = (quizSet) => navigate(`/quiz-set/${quizSet.id}/ubah`)
  const editQuestions = (quizSet) =>
    navigate(`/quiz-set/${quizSet.id}/soal/${quizSet.questionCount > 0 ? 'edit' : 'tambah'}`)

  const openSend = async (quizSet) => {
    if (quizSet.questionCount === 0) {
      showToast('Tambahkan soal dulu sebelum mengirim quiz set.', 'error')
      return
    }
    if (quizSet.needsReviewCount > 0) {
      showToast(`Lengkapi kunci jawaban pada ${quizSet.needsReviewCount} soal sebelum mengirim.`, 'error')
      return
    }
    if (preparingSendId) return
    setPreparingSendId(quizSet.id)
    try {
      const connected = await getConnectedDevices()
      if (connected.length === 0) {
        showToast('Tidak ada layar MAXHUB yang sedang terhubung.', 'error')
        return
      }
      setDevices(connected)
      setSendTarget(quizSet)
    } catch (error) {
      showToast(`Daftar layar gagal dimuat: ${error.message}`, 'error')
    } finally {
      setPreparingSendId(null)
    }
  }

  const closeSend = () => {
    if (!isSending) setSendTarget(null)
  }

  const confirmSend = async () => {
    if (!sendTarget || isSending) return
    setIsSending(true)
    try {
      const result = await sendQuizSetToDevices(sendTarget)
      markSent(sendTarget.id, result.sentAt)
      showToast(`“${sendTarget.title}” masuk antrean untuk ${result.deliveries.length} layar.`, 'success', {
        title: 'Soal berhasil dikirim!',
      })
      monitorDelivery(result.batchId, sendTarget.title)
      setSendTarget(null)
    } catch (error) {
      showToast(error.message, 'error')
    } finally {
      setIsSending(false)
    }
  }

  const monitorDelivery = async (batchId, title) => {
    const pause = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))
    for (let attempt = 0; attempt < 120; attempt += 1) {
      await pause(3000)
      try {
        const deliveries = await getDeliveryBatch(batchId)
        const finished = deliveries.every((delivery) => ['delivered', 'failed'].includes(delivery.status))
        if (!finished) continue
        const delivered = deliveries.filter((delivery) => delivery.status === 'delivered').length
        const failed = deliveries.length - delivered
        if (failed === 0) {
          showToast(`“${title}” sudah diterima di ${delivered} layar.`, 'success', { title: 'Soal diterima di layar!' })
        } else {
          showToast(`“${title}”: ${delivered} berhasil diterima, ${failed} gagal.`, 'error')
        }
        return
      } catch (error) {
        showToast(`Status pengiriman gagal diperiksa: ${error.message}`, 'error')
        return
      }
    }
    showToast(`“${title}” masih menunggu konfirmasi dari aplikasi MAXHUB.`, 'info')
  }

  const requestDelete = (quizSet) => setDeleteTarget(quizSet)
  const cancelDelete = () => {
    if (!isDeleting) setDeleteTarget(null)
  }
  const confirmDelete = async () => {
    if (!deleteTarget || isDeleting) return
    const deleted = deleteTarget
    setIsDeleting(true)
    try {
      await deleteQuizSet(deleted.id)
      setDeleteTarget(null)
      showToast(`“${deleted.title}” beserta soalnya sudah dihapus.`, 'success', { title: 'Quiz set dihapus' })
      onDeleted?.(deleted)
    } catch (error) {
      showToast(`Quiz set gagal dihapus: ${error.message}`, 'error')
      setDeleteTarget(null)
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    device: {
      id: 'all-connected',
      name: `${devices.length} layar MAXHUB`,
      brand: 'MAXHUB',
      type: 'Smart TV',
      location: devices.map((deviceItem) => deviceItem.location || deviceItem.name).join(', '),
      count: devices.length,
      isConnected: devices.length > 0,
    },
    viewQuestions,
    editInfo,
    editQuestions,
    send: {
      target: sendTarget,
      isSending,
      preparingId: preparingSendId,
      open: openSend,
      close: closeSend,
      confirm: confirmSend,
    },
    remove: {
      target: deleteTarget,
      isDeleting,
      request: requestDelete,
      cancel: cancelDelete,
      confirm: confirmDelete,
    },
  }
}
