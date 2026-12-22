import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'
import { validateLoginForm } from '../models/userModel'

const INITIAL_FORM = { username: '', password: '' }

export function useLoginController() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setAuthError('')
  }

  const togglePasswordVisibility = () => setIsPasswordVisible((visible) => !visible)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    const validation = validateLoginForm(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setIsSubmitting(true)
    try {
      const user = await login(form.username, form.password)
      showToast('Senang melihatmu lagi. Yuk, siapkan kuis hari ini!', 'success', {
        title: `Selamat datang, ${user.name}!`,
      })
      const redirectTo = location.state?.from ?? '/dashboard'
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setAuthError(
        error.message.includes('Invalid username or password')
          ? 'Username atau password salah.'
          : error.message,
      )
      setForm((current) => ({ ...current, password: '' }))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    form,
    errors,
    authError,
    isPasswordVisible,
    isSubmitting,
    handleChange,
    handleSubmit,
    togglePasswordVisibility,
  }
}
