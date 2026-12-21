import { useState } from 'react'
import { validateNewPassword } from '../models/userModel'

const INITIAL_FORM = { password: '', confirmPassword: '' }

export function useResetPasswordController() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  const errors = hasSubmitted ? validateNewPassword(form) : {}

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.keys(validateNewPassword(form)).length > 0) return

    setIsCompleted(true)
  }

  return { form, errors, isCompleted, handleChange, handleSubmit }
}
