import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'
import { canManageTeachers } from '../models/userModel'

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { to: '/quiz-set', label: 'Quiz Set', icon: 'layers' },
]

export const ADMIN_NAV_ITEMS = [{ to: '/guru/tambah', label: 'Tambah Akun Guru', icon: 'userPlus' }]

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
  const confirmLogout = async () => {
    setIsLogoutOpen(false)
    try {
      await logout()
      navigate('/login', { replace: true })
      showToast('Kamu sudah keluar dari akun.', 'info')
    } catch (error) {
      showToast(`Logout gagal: ${error.message}`, 'error')
    }
  }

  return {
    user,
    navItems: canManageTeachers(user) ? [...NAV_ITEMS, ...ADMIN_NAV_ITEMS] : NAV_ITEMS,
    isSidebarOpen,
    isLogoutOpen,
    openSidebar,
    closeSidebar,
    requestLogout,
    cancelLogout,
    confirmLogout,
  }
}
