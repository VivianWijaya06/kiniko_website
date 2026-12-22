import { Link, useNavigate } from 'react-router'
import { AuthLayout } from '../../layouts/AuthLayout/AuthLayout'
import { Button } from '../../components/Button/Button'
import { FormField } from '../../components/FormField/FormField'
import { Icon } from '../../components/Icon/Icon'
import { PasswordInput } from '../../components/PasswordInput/PasswordInput'
import { useResetPasswordController } from '../../../controllers/useResetPasswordController'
import { MIN_PASSWORD_LENGTH } from '../../../models/userModel'

export function ResetPasswordPage() {
  const page = useResetPasswordController()
  const navigate = useNavigate()

  if (page.isCompleted) {
    return (
      <AuthLayout>
        <section className="login-card" role="status">
          <span className="login-card__badge login-card__badge--success">
            <Icon name="check" size={28} />
          </span>
          <header className="login-card__header">
            <h1>Password diperbarui</h1>
            <p>Silakan masuk memakai password barumu.</p>
          </header>
          {page.errorMessage && <div className="login-card__alert" role="alert">{page.errorMessage}</div>}
          <Button size="lg" fullWidth onClick={() => navigate('/login')}>
            Ke halaman login
          </Button>
        </section>
      </AuthLayout>
    )
  }

  if (page.isCheckingRecovery) {
    return (
      <AuthLayout>
        <section className="login-card" role="status">
          <header className="login-card__header">
            <h1>Memeriksa tautan</h1>
            <p>Mohon tunggu sebentar.</p>
          </header>
        </section>
      </AuthLayout>
    )
  }

  if (!page.hasRecoverySession) {
    return (
      <AuthLayout>
        <section className="login-card" role="status">
          <span className="login-card__badge">
            <Icon name="alert" size={26} />
          </span>
          <header className="login-card__header">
            <h1>Tautan reset tidak valid</h1>
            <p>{page.errorMessage || 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan reset baru.'}</p>
          </header>
          <Button size="lg" fullWidth onClick={() => navigate('/lupa-password')}>
            Minta tautan baru
          </Button>
          <Link className="login-card__back" to="/login">
            <Icon name="arrowLeft" size={17} />
            Kembali ke login
          </Link>
        </section>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form className="login-card" onSubmit={page.handleSubmit} noValidate>
        <header className="login-card__header">
          <h1>Buat password baru</h1>
          <p>Setelah disimpan, pakai password ini untuk login berikutnya.</p>
        </header>

        {page.errorMessage && (
          <div className="login-card__alert" role="alert">
            <Icon name="alert" size={18} />
            {page.errorMessage}
          </div>
        )}

        <FormField
          label="Password baru"
          htmlFor="password"
          hint={`Minimal ${MIN_PASSWORD_LENGTH} karakter.`}
          error={page.errors.password}
        >
          <PasswordInput
            id="password"
            placeholder="Masukkan password baru"
            value={page.form.password}
            onChange={page.handleChange}
            hasError={Boolean(page.errors.password)}
            autoFocus
          />
        </FormField>

        <FormField label="Ulangi password baru" htmlFor="confirmPassword" error={page.errors.confirmPassword}>
          <PasswordInput
            id="confirmPassword"
            placeholder="Ketik ulang password baru"
            value={page.form.confirmPassword}
            onChange={page.handleChange}
            hasError={Boolean(page.errors.confirmPassword)}
          />
        </FormField>

        <Button type="submit" size="lg" fullWidth isLoading={page.isSaving}>
          Simpan password
        </Button>
        <Link className="login-card__back" to="/login">
          <Icon name="arrowLeft" size={17} />
          Kembali ke login
        </Link>
      </form>
    </AuthLayout>
  )
}
