import { useNavigate } from 'react-router'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <EmptyState
      icon="search"
      title="Halaman tidak ditemukan"
      description="Alamat yang kamu buka tidak tersedia. Kembali ke dashboard untuk melanjutkan."
      action={
        <Button icon="grid" onClick={() => navigate('/dashboard')}>
          Ke Dashboard
        </Button>
      }
    />
  )
}
