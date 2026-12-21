import { Outlet, useLocation } from 'react-router'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { Icon } from '../../components/Icon/Icon'
import { Logo } from '../../components/Logo/Logo'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { useMainLayoutController } from '../../../controllers/useMainLayoutController'
import './MainLayout.css'

export function MainLayout() {
  const layout = useMainLayoutController()
  const location = useLocation()

  return (
    <div className="main-layout">
      <Sidebar
        navItems={layout.navItems}
        user={layout.user}
        isOpen={layout.isSidebarOpen}
        onClose={layout.closeSidebar}
        onLogout={layout.requestLogout}
      />

      <div className="main-layout__body">
        <header className="mobile-bar">
          <button type="button" className="mobile-bar__menu" onClick={layout.openSidebar} aria-label="Buka menu">
            <Icon name="menu" size={22} />
          </button>
          <Logo />
        </header>

        <main className="main-layout__content" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        isOpen={layout.isLogoutOpen}
        title="Anda yakin ingin keluar?"
        description="Anda akan keluar dari akun dan perlu masuk kembali untuk melanjutkan."
        confirmLabel="Keluar"
        icon="logout"
        onCancel={layout.cancelLogout}
        onConfirm={layout.confirmLogout}
      />
    </div>
  )
}
