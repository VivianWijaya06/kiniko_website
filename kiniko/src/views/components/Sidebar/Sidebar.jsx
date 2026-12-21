import { NavLink } from 'react-router'
import { Icon } from '../Icon/Icon'
import { Logo } from '../Logo/Logo'
import { classNames } from '../../../utils/classNames'
import { getInitials } from '../../../utils/format'
import './Sidebar.css'

export function Sidebar({ navItems, user, isOpen, onClose, onLogout }) {
  return (
    <>
      <div className={classNames('sidebar-scrim', isOpen && 'is-visible')} onClick={onClose} aria-hidden="true" />
      <aside className={classNames('sidebar', isOpen && 'is-open')} aria-label="Navigasi samping">
        <div className="sidebar__brand">
          <NavLink to="/dashboard" onClick={onClose} aria-label="Kiniko — ke Dashboard">
            <Logo />
          </NavLink>
          <button type="button" className="sidebar__close" onClick={onClose} aria-label="Tutup menu">
            <Icon name="close" size={20} />
          </button>
        </div>

        <p className="sidebar__caption">Menu utama</p>
        <nav className="sidebar__nav" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => classNames('sidebar__link', isActive && 'is-active')}
            >
              <Icon name={item.icon} size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__spacer" />

        <div className="sidebar__profile">
          <span className="sidebar__avatar" aria-hidden="true">
            {getInitials(user.name)}
          </span>
          <span className="sidebar__profile-text">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </span>
          <button
            type="button"
            className="sidebar__logout"
            onClick={onLogout}
            aria-label="Keluar dari akun"
            title="Keluar"
          >
            <Icon name="logout" size={20} />
          </button>
        </div>
      </aside>
    </>
  )
}
