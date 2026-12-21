import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useToast } from './hooks/useToast'
import { EMPTY_TEACHER_FORM, validateTeacherForm } from '../models/userModel'

export function useTeacherFormController() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_TEACHER_FORM)
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const errors = hasSubmitted ? validateTeacherForm(form) : {}

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleCancel = () => navigate('/dashboard')

  const handleSubmit = (event) => {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.keys(validateTeacherForm(form)).length > 0) {
      showToast('Periksa kembali data akun guru.', 'error')
      return
    }

    showToast('Data valid, tetapi akun belum dibuat karena backend belum terhubung.', 'info')
  }

  return { form, errors, handleInputChange, handleCancel, handleSubmit }
}
