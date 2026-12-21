import { useState } from 'react'
import { validateForgotPasswordForm } from '../models/userModel'

export function useForgotPasswordController() {
  const [identifier, setIdentifier] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleChange = (event) => {
    setIdentifier(event.target.value)
    setErrors({})
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validation = validateForgotPasswordForm({ identifier })
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setIsSubmitted(true)
  }

  const handleRetry = () => setIsSubmitted(false)

  return { identifier, errors, isSubmitted, handleChange, handleSubmit, handleRetry }
}
