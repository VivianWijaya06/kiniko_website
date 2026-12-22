import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { Icon } from '../../components/Icon/Icon'
import { Logo } from '../../components/Logo/Logo'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { useMainLayoutController } from '../../../controllers/useMainLayoutController'
import { classNames } from '../../../utils/classNames'
import './MainLayout.css'

/* Urutan halaman untuk menentukan arah animasi: maju (dari kanan) atau mundur (dari kiri). */
const SECTION_ORDER = ['dashboard', 'quiz-set', 'guru']

function getPageRank(pathname) {
  const segments = pathname.split('/').filter(Boolean)
  const sectionIndex = SECTION_ORDER.indexOf(segments[0])
  return (sectionIndex === -1 ? SECTION_ORDER.length : sectionIndex) * 10 + segments.length
}

export function MainLayout() {
  const layout = useMainLayoutController()
  const location = useLocation()
  const [transition, setTransition] = useState({ path: location.pathname, direction: 'none' })

  if (transition.path !== location.pathname) {
    const isForward = getPageRank(location.pathname) >= getPageRank(transition.path)
    setTransition({ path: location.pathname, direction: isForward ? 'forward' : 'back' })
  }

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

        <main
          className={classNames('main-layout__content', `main-layout__content--${transition.direction}`)}
          key={location.pathname}
        >
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        isOpen={layout.isLogoutOpen}
        title="Anda yakin ingin keluar?"
        description="Anda akan keluar dari akun dan perlu masuk kembali untuk melanjutkan."
        confirmLabel="Keluar"
        loadingLabel="Keluar…"
        isLoading={layout.isLoggingOut}
        icon="logout"
        onCancel={layout.cancelLogout}
        onConfirm={layout.confirmLogout}
      />
    </div>
  )
}
