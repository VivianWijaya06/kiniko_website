import { ConfirmModal } from '../ConfirmModal/ConfirmModal'
import { SendToTvModal } from '../SendToTvModal/SendToTvModal'

export function QuizSetActionModals({ actions }) {
  const { device, send, remove } = actions
  return (
    <>
      <SendToTvModal
        quizSet={send.target}
        device={device}
        isSending={send.isSending}
        onClose={send.close}
        onConfirm={send.confirm}
      />
      <ConfirmModal
        isOpen={Boolean(remove.target)}
        title="Hapus quiz set ini?"
        description={
          remove.target
            ? `“${remove.target.title}” beserta ${remove.target.questionCount} soal di dalamnya akan dihapus permanen.`
            : ''
        }
        confirmLabel="Hapus"
        loadingLabel="Menghapus…"
        isLoading={remove.isDeleting}
        icon="trash"
        onCancel={remove.cancel}
        onConfirm={remove.confirm}
      />
    </>
  )
}
