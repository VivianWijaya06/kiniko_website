import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { to: '/quiz-set', label: 'Quiz Set', icon: 'layers' },
]

export function useMainLayoutController() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)

  const openSidebar = () => setIsSidebarOpen(true)
  const closeSidebar = () => setIsSidebarOpen(false)

  const requestLogout = () => {
    setIsSidebarOpen(false)
    setIsLogoutOpen(true)
  }
  const cancelLogout = () => setIsLogoutOpen(false)
  const confirmLogout = () => {
    setIsLogoutOpen(false)
    logout()
    navigate('/login', { replace: true })
    showToast('Kamu sudah keluar dari akun.', 'info')
  }

  return {
    user,
    navItems: NAV_ITEMS,
    isSidebarOpen,
    isLogoutOpen,
    openSidebar,
    closeSidebar,
    requestLogout,
    cancelLogout,
    confirmLogout,
  }
}
