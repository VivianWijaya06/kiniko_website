import { readStorage, removeStorage, writeStorage } from '../utils/storage'

const TEACHERS = [
  {
    id: 'guru-rina',
    username: 'rina',
    password: 'kiniko123',
    name: 'Ibu Rina',
    shortName: 'Bu Rina',
    email: 'rina@gmail.com',
  },
  {
    id: 'guru-agus',
    username: 'agus',
    password: 'kiniko123',
    name: 'Bapak Agus',
    shortName: 'Pak Agus',
    email: 'agus@gmail.com',
  },
]

export const DEMO_ACCOUNT = { username: 'rina', password: 'kiniko123' }

const SESSION_KEY = 'session'

function toPublicUser({ id, username, name, shortName, email }) {
  return { id, username, name, shortName, email }
}

export function getTeachers() {
  return TEACHERS.map(toPublicUser)
}

export function getTeacherById(teacherId) {
  const teacher = TEACHERS.find((item) => item.id === teacherId)
  return teacher ? toPublicUser(teacher) : null
}

export function authenticate(username, password) {
  const normalized = username.trim().toLowerCase()
  const teacher = TEACHERS.find((item) => item.username === normalized && item.password === password)
  return teacher ? toPublicUser(teacher) : null
}

export function loadSession() {
  const session = readStorage(SESSION_KEY, null)
  return session ? getTeacherById(session.userId) : null
}

export function saveSession(user) {
  writeStorage(SESSION_KEY, { userId: user.id, loggedInAt: new Date().toISOString() })
}

export function clearSession() {
  removeStorage(SESSION_KEY)
}

export function validateLoginForm({ username, password }) {
  const errors = {}
  if (!username.trim()) errors.username = 'Username wajib diisi.'
  if (!password) errors.password = 'Password wajib diisi.'
  return errors
}
