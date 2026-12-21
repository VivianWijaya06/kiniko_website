import { Button } from '../../components/Button/Button'
import { FormField } from '../../components/FormField/FormField'
import { Icon } from '../../components/Icon/Icon'
import { Logo } from '../../components/Logo/Logo'
import { useLoginController } from '../../../controllers/useLoginController'
import { classNames } from '../../../utils/classNames'
import './LoginPage.css'

export function LoginPage() {
  const login = useLoginController()

  return (
    <div className="login-page">
      <div className="login-page__decor" aria-hidden="true">
        <span className="login-page__blob login-page__blob--one" />
        <span className="login-page__blob login-page__blob--two" />
      </div>

      <div className="login-page__inner">
        <Logo size="lg" />

        <form className="login-card" onSubmit={login.handleSubmit} noValidate>
          <header className="login-card__header">
            <h1>Selamat datang</h1>
            <p>Masuk ke ruang guru untuk mengelola quiz set kelasmu.</p>
          </header>

          {login.authError && (
            <div className="login-card__alert" role="alert">
              <Icon name="alert" size={18} />
              {login.authError}
            </div>
          )}

          <FormField label="Username" htmlFor="username" error={login.errors.username}>
            <div className="login-card__control">
              <Icon name="user" size={19} />
              <input
                id="username"
                name="username"
                className={classNames('input', login.errors.username && 'input--error')}
                placeholder="Masukkan username"
                autoComplete="username"
                value={login.form.username}
                onChange={login.handleChange}
                aria-invalid={Boolean(login.errors.username) || undefined}
                autoFocus
              />
            </div>
          </FormField>

          <FormField label="Password" htmlFor="password" error={login.errors.password}>
            <div className="login-card__control">
              <Icon name="lock" size={19} />
              <input
                id="password"
                name="password"
                type={login.isPasswordVisible ? 'text' : 'password'}
                className={classNames('input', login.errors.password && 'input--error')}
                placeholder="Masukkan password"
                autoComplete="current-password"
                value={login.form.password}
                onChange={login.handleChange}
                aria-invalid={Boolean(login.errors.password) || undefined}
              />
              <button
                type="button"
                className="login-card__toggle"
                onClick={login.togglePasswordVisibility}
                aria-label={login.isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                <Icon name={login.isPasswordVisible ? 'eyeOff' : 'eye'} size={19} />
              </button>
            </div>
          </FormField>

          <Button type="submit" size="lg" fullWidth>
            Login
          </Button>

          <p className="login-card__demo">
            <Icon name="info" size={15} />
            Akun demo: <code>{login.demoAccount.username}</code> / <code>{login.demoAccount.password}</code>
          </p>
        </form>

        <p className="login-page__footer">© 2026 Kiniko · Belajar jadi lebih menyenangkan</p>
      </div>
    </div>
  )
}
