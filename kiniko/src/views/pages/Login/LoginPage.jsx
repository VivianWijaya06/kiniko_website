import { Link } from 'react-router'
import { AuthLayout } from '../../layouts/AuthLayout/AuthLayout'
import { Button } from '../../components/Button/Button'
import { FormField } from '../../components/FormField/FormField'
import { Icon } from '../../components/Icon/Icon'
import { useLoginController } from '../../../controllers/useLoginController'
import { classNames } from '../../../utils/classNames'

export function LoginPage() {
  const login = useLoginController()

  return (
    <AuthLayout>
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

        <Link className="login-card__forgot" to="/lupa-password">
          Lupa password?
        </Link>

        <Button type="submit" size="lg" fullWidth isLoading={login.isSubmitting}>
          {login.isSubmitting ? 'Sedang masuk…' : 'Login'}
        </Button>
      </form>
    </AuthLayout>
  )
}
