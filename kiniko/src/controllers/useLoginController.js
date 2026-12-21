import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'
import { DEMO_ACCOUNT, validateLoginForm } from '../models/userModel'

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

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setAuthError('')
  }

  const togglePasswordVisibility = () => setIsPasswordVisible((visible) => !visible)

  const handleSubmit = (event) => {
    event.preventDefault()
    const validation = validateLoginForm(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    const user = login(form.username, form.password)
    if (!user) {
      setAuthError('Username atau password salah. Coba lagi.')
      setForm((current) => ({ ...current, password: '' }))
      return
    }

    showToast(`Selamat datang, ${user.name}!`)
    const redirectTo = location.state?.from ?? '/dashboard'
    navigate(redirectTo, { replace: true })
  }

  return {
    form,
    errors,
    authError,
    isPasswordVisible,
    demoAccount: DEMO_ACCOUNT,
    handleChange,
    handleSubmit,
    togglePasswordVisibility,
  }
}
