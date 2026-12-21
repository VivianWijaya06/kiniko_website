import { Logo } from '../../components/Logo/Logo'
import '../../pages/Login/LoginPage.css'

export function AuthLayout({ children }) {
  return (
    <div className="login-page">
      <div className="login-page__decor" aria-hidden="true">
        <span className="login-page__blob login-page__blob--one" />
        <span className="login-page__blob login-page__blob--two" />
      </div>

      <div className="login-page__inner">
        <Logo size="lg" />
        {children}
        <p className="login-page__footer">© 2026 Kiniko · Belajar jadi lebih menyenangkan</p>
      </div>
    </div>
  )
}
