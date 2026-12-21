export function validateLoginForm({ username, password }) {
  const errors = {}
  if (!username.trim()) errors.username = 'Username wajib diisi.'
  if (!password) errors.password = 'Password wajib diisi.'
  return errors
}
