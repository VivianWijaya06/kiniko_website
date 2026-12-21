import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../controllers/hooks/useAuth'

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p role="status">Memuat akun…</p>
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <p role="status">Memuat akun…</p>
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />
}
