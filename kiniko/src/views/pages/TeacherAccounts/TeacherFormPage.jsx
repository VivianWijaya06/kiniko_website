import { PageHeader } from '../../components/PageHeader/PageHeader'
import { FormField } from '../../components/FormField/FormField'
import { PasswordInput } from '../../components/PasswordInput/PasswordInput'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { useTeacherFormController } from '../../../controllers/useTeacherFormController'
import { MIN_PASSWORD_LENGTH } from '../../../models/userModel'
import { classNames } from '../../../utils/classNames'
import './TeacherFormPage.css'

export function TeacherFormPage() {
  const page = useTeacherFormController()
  const { form, errors } = page

  const inputProps = (name) => ({
    id: name,
    name,
    className: classNames('input', errors[name] && 'input--error'),
    value: form[name],
    onChange: page.handleInputChange,
    'aria-invalid': Boolean(errors[name]) || undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  return (
    <form className="teacher-form" onSubmit={page.handleSubmit} noValidate>
      <PageHeader
        title="Tambah Akun Guru"
        description="Buat akun agar guru bisa masuk dan mengelola quiz set"
        onBack={page.handleCancel}
        icon="userPlus"
      />

      <div className="teacher-form__sections">
        <section className="teacher-form__card card" aria-labelledby="teacher-profile-title">
          <h2 id="teacher-profile-title" className="teacher-form__card-title">
            Data Guru
          </h2>
          <div className="teacher-form__row">
            <FormField label="Nama Lengkap" htmlFor="name" required error={errors.name}>
              <input {...inputProps('name')} placeholder="Contoh: Siti Rahmawati" autoComplete="off" autoFocus />
            </FormField>
            <FormField
              label="Nama Panggilan"
              htmlFor="shortName"
              hint="Opsional. Tampil di daftar quiz set."
            >
              <input {...inputProps('shortName')} placeholder="Contoh: Bu Siti" autoComplete="off" />
            </FormField>
          </div>
          <FormField
            label="Email"
            htmlFor="email"
            required
            hint="Dipakai untuk mengirim tautan jika guru lupa password."
            error={errors.email}
          >
            <input {...inputProps('email')} type="email" placeholder="nama@sekolah.sch.id" autoComplete="off" />
          </FormField>
        </section>

        <section className="teacher-form__card card" aria-labelledby="teacher-login-title">
          <h2 id="teacher-login-title" className="teacher-form__card-title">
            Akses Login
          </h2>
          <FormField
            label="Username"
            htmlFor="username"
            required
            hint="Tanpa spasi. Guru memakai username ini untuk login."
            error={errors.username}
          >
            <input
              {...inputProps('username')}
              placeholder="Contoh: siti.rahmawati"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </FormField>
          <div className="teacher-form__row">
            <FormField
              label="Password Awal"
              htmlFor="password"
              required
              hint={`Minimal ${MIN_PASSWORD_LENGTH} karakter.`}
              error={errors.password}
            >
              <PasswordInput
                id="password"
                placeholder="Masukkan password"
                value={form.password}
                onChange={page.handleInputChange}
                hasError={Boolean(errors.password)}
              />
            </FormField>
            <FormField label="Ulangi Password" htmlFor="confirmPassword" required error={errors.confirmPassword}>
              <PasswordInput
                id="confirmPassword"
                placeholder="Ketik ulang password"
                value={form.confirmPassword}
                onChange={page.handleInputChange}
                hasError={Boolean(errors.confirmPassword)}
              />
            </FormField>
          </div>
        </section>
      </div>

      <ActionBar info="Kolom bertanda * wajib diisi.">
        <Button variant="secondary" size="lg" onClick={page.handleCancel} disabled={page.isSaving}>
          Batal
        </Button>
        <Button type="submit" size="lg" isLoading={page.isSaving}>
          {page.isSaving ? 'Membuat akun…' : 'Tambah Akun'}
        </Button>
      </ActionBar>
    </form>
  )
}
