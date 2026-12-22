import { Link } from 'react-router'
import { AuthLayout } from '../../layouts/AuthLayout/AuthLayout'
import { Button } from '../../components/Button/Button'
import { FormField } from '../../components/FormField/FormField'
import { Icon } from '../../components/Icon/Icon'
import { useForgotPasswordController } from '../../../controllers/useForgotPasswordController'
import { classNames } from '../../../utils/classNames'

export function ForgotPasswordPage() {
  const page = useForgotPasswordController()

  const backToLogin = (
    <Link className="login-card__back" to="/login">
      <Icon name="arrowLeft" size={17} />
      Kembali ke login
    </Link>
  )

  if (page.isSubmitted) {
    return (
      <AuthLayout>
        <section className="login-card" role="status">
          <span className="login-card__badge">
            <Icon name="send" size={26} />
          </span>
          <header className="login-card__header">
            <h1>Cek email kamu</h1>
            <p>
              Jika akun <strong>{page.identifier.trim()}</strong> terdaftar, tautan untuk membuat password baru akan
              dikirim ke emailnya. Periksa juga folder spam.
            </p>
          </header>
          <Button variant="secondary" size="lg" fullWidth onClick={page.handleRetry}>
            Ganti username atau email
          </Button>
          {backToLogin}
        </section>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form className="login-card" onSubmit={page.handleSubmit} noValidate>
        <header className="login-card__header">
          <h1>Lupa password?</h1>
          <p>Masukkan username atau email akunmu. Kami akan mengirim tautan untuk membuat password baru.</p>
        </header>

        <FormField label="Username atau email" htmlFor="identifier" error={page.errors.identifier}>
          <div className="login-card__control">
            <Icon name="user" size={19} />
            <input
              id="identifier"
              name="identifier"
              className={classNames('input', page.errors.identifier && 'input--error')}
              placeholder="Masukkan username atau email"
              autoComplete="username"
              autoCapitalize="none"
              value={page.identifier}
              onChange={page.handleChange}
              aria-invalid={Boolean(page.errors.identifier) || undefined}
              aria-describedby={page.errors.identifier ? 'identifier-error' : undefined}
              autoFocus
            />
          </div>
        </FormField>

        <Button type="submit" size="lg" fullWidth isLoading={page.isSending}>
          Kirim tautan reset
        </Button>
        {backToLogin}
      </form>
    </AuthLayout>
  )
}
