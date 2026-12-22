import { useEffect, useState } from 'react'
import { validateNewPassword } from '../models/userModel'
import { getSupabaseClient } from '../services/supabase'

const INITIAL_FORM = { password: '', confirmPassword: '' }

export function useResetPasswordController() {
  const [recoveryLink] = useState(() => {
    if (typeof window === 'undefined') return false
    const hashParams = new URLSearchParams(window.location.hash.slice(1))
    const queryParams = new URLSearchParams(window.location.search)
    return (
      hashParams.get('type') === 'recovery' ||
      queryParams.get('type') === 'recovery'
    )
  })
  const [form, setForm] = useState(INITIAL_FORM)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [isCheckingRecovery, setIsCheckingRecovery] = useState(true)
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const errors = hasSubmitted ? validateNewPassword(form) : {}

  useEffect(() => {
    let active = true
    let recoveryEventSeen = false
    const supabase = getSupabaseClient()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        recoveryEventSeen = true
        setHasRecoverySession(Boolean(session))
        setIsCheckingRecovery(false)
      }
    })

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setErrorMessage(error.message)
          setHasRecoverySession(false)
        } else {
          setHasRecoverySession(Boolean(data.session && (recoveryLink || recoveryEventSeen)))
        }
        setIsCheckingRecovery(false)
      })
      .catch((error) => {
        if (!active) return
        setErrorMessage(error.message)
        setHasRecoverySession(false)
        setIsCheckingRecovery(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [recoveryLink])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.keys(validateNewPassword(form)).length > 0) return
    if (!hasRecoverySession) {
      setErrorMessage('Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.')
      return
    }

    setIsSaving(true)
    setErrorMessage('')
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.updateUser({ password: form.password })
      if (error) throw error

      setIsCompleted(true)
      try {
        const { error: signOutError } = await supabase.auth.signOut()
        if (signOutError) throw signOutError
      } catch {
        setErrorMessage('Password berhasil diperbarui, tetapi sesi belum berakhir. Silakan keluar setelah login.')
      }
    } catch (error) {
      setErrorMessage(`Password gagal diperbarui: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  return {
    form,
    errors,
    isCompleted,
    isCheckingRecovery,
    hasRecoverySession,
    isSaving,
    errorMessage,
    handleChange,
    handleSubmit,
  }
}
