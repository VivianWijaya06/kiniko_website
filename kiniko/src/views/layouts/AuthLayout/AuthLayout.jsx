import { Logo } from '../../components/Logo/Logo'
import '../../pages/Login/LoginPage.css'

export function AuthLayout({ children }) {
  return (
    <div className="login-page">
      <div className="login-page__inner">
        <Logo size="lg" />
        {children}
      </div>
      <p className="login-page__footer">© 2026 Kiniko · Belajar jadi lebih menyenangkan</p>
    </div>
  )
}
