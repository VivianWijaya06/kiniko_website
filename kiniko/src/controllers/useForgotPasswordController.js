import { useState } from 'react'
import { validateForgotPasswordForm } from '../models/userModel'
import { api } from '../services/api'
import { useToast } from './hooks/useToast'

export function useForgotPasswordController() {
  const { showToast } = useToast()
  const [identifier, setIdentifier] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const handleChange = (event) => {
    setIdentifier(event.target.value)
    setErrors({})
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validation = validateForgotPasswordForm({ identifier })
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setIsSending(true)
    try {
      await api.requestPasswordRecovery(identifier.trim())
      setIsSubmitted(true)
    } catch (error) {
      showToast(`Tautan reset gagal dikirim: ${error.message}`, 'error')
    } finally {
      setIsSending(false)
    }
  }

  const handleRetry = () => setIsSubmitted(false)

  return { identifier, errors, isSubmitted, isSending, handleChange, handleSubmit, handleRetry }
}
