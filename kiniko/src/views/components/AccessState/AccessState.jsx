import { useNavigate } from 'react-router'
import { EmptyState } from '../EmptyState/EmptyState'
import { Button } from '../Button/Button'
import { ACCESS } from '../../../controllers/quizSetAccess'

const MESSAGES = {
  [ACCESS.NOT_FOUND]: {
    icon: 'search',
    title: 'Quiz set tidak ditemukan',
    description: 'Quiz set ini mungkin sudah dihapus atau tautannya salah.',
  },
  [ACCESS.FORBIDDEN]: {
    icon: 'lock',
    title: 'Hanya pembuat yang bisa mengubah',
    description: 'Quiz set ini dibuat oleh guru lain. Kamu tetap bisa melihat dan mengirimnya ke kelas.',
  },
}

export function AccessState({ access }) {
  const navigate = useNavigate()
  const message = MESSAGES[access] ?? MESSAGES[ACCESS.NOT_FOUND]
  return (
    <EmptyState
      {...message}
      action={
        <Button variant="secondary" icon="arrowLeft" onClick={() => navigate('/quiz-set')}>
          Kembali ke Quiz Set
        </Button>
      }
    />
  )
}
