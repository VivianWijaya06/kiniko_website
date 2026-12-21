import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../controllers/hooks/useAuth'
import { canManageTeachers } from '../models/userModel'
import { EmptyState } from '../views/components/EmptyState/EmptyState'

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p role="status">Memuat akun…</p>
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function AdminRoute() {
  const { user } = useAuth()
  if (canManageTeachers(user)) return <Outlet />
  return (
    <EmptyState icon="lock" title="Khusus admin" description="Halaman ini hanya bisa dibuka oleh akun admin." />
  )
}

export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <p role="status">Memuat akun…</p>
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />
}
