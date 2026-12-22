import { getSupabaseClient } from './supabase'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '')

async function loginWithUsername(username, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body?.error ?? `Request failed (${response.status}).`)

  const { error } = await getSupabaseClient().auth.setSession(body.session)
  if (error) throw error
  return body.user
}

async function request(path, options = {}) {
  const {
    data: { session },
    error: sessionError,
  } = await getSupabaseClient().auth.getSession()
  if (sessionError) throw sessionError

  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (session?.access_token) headers.set('Authorization', `Bearer ${session.access_token}`)

  const response = await fetch(`${API_URL}/api${path}`, { ...options, headers })
  const body = response.status === 204 ? null : await response.json()
  if (!response.ok) throw new Error(body?.error ?? `Request failed (${response.status}).`)
  return body
}

export const api = {
  loginWithUsername,
  requestPasswordRecovery: (identifier) =>
    request('/auth/password-recovery', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),
  getMe: () => request('/me'),
  getQuizSets: () => request('/quiz-sets'),
  getTeachers: () => request('/teachers'),
  createTeacherAccount: (teacher) =>
    request('/teachers', { method: 'POST', body: JSON.stringify(teacher) }),
  getDevices: () => request('/devices'),
  createQuizSet: (form) =>
    request('/quiz-sets', { method: 'POST', body: JSON.stringify(form) }),
  updateQuizSet: (quizSetId, form) =>
    request(`/quiz-sets/${quizSetId}`, { method: 'PATCH', body: JSON.stringify(form) }),
  saveQuestions: (quizSetId, questions) =>
    request(`/quiz-sets/${quizSetId}/questions`, { method: 'PUT', body: JSON.stringify({ questions }) }),
  deleteQuizSet: (quizSetId) => request(`/quiz-sets/${quizSetId}`, { method: 'DELETE' }),
  sendQuizSet: (quizSetId) => request(`/quiz-sets/${quizSetId}/send`, { method: 'POST', body: '{}' }),
  getDeliveryBatch: (batchId) => request(`/delivery-batches/${batchId}`),
}
