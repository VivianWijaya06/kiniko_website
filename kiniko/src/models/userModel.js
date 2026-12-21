export function validateLoginForm({ username, password }) {
  const errors = {}
  if (!username.trim()) errors.username = 'Username wajib diisi.'
  if (!password) errors.password = 'Password wajib diisi.'
  return errors
}

export const MIN_PASSWORD_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const EMPTY_TEACHER_FORM = {
  name: '',
  shortName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export function canManageTeachers(user) {
  return user?.role === 'admin'
}

export function validateForgotPasswordForm({ identifier }) {
  const errors = {}
  if (!identifier.trim()) errors.identifier = 'Username atau email wajib diisi.'
  return errors
}

export function validateNewPassword({ password, confirmPassword }) {
  const errors = {}
  if (!password) errors.password = 'Password wajib diisi.'
  else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password minimal ${MIN_PASSWORD_LENGTH} karakter.`
  }
  if (!confirmPassword) errors.confirmPassword = 'Ulangi password.'
  else if (confirmPassword !== password) errors.confirmPassword = 'Password tidak sama.'
  return errors
}

export function validateTeacherForm(form) {
  const errors = validateNewPassword(form)
  if (!form.name.trim()) errors.name = 'Nama lengkap wajib diisi.'
  if (!form.username.trim()) errors.username = 'Username wajib diisi.'
  else if (/\s/.test(form.username.trim())) errors.username = 'Username tidak boleh memakai spasi.'
  if (!form.email.trim()) errors.email = 'Email wajib diisi.'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Format email belum benar.'
  return errors
}
