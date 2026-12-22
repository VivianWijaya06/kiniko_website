import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useToast } from './hooks/useToast'
import { EMPTY_TEACHER_FORM, validateTeacherForm } from '../models/userModel'
import { api } from '../services/api'

export function useTeacherFormController() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_TEACHER_FORM)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const errors = hasSubmitted ? validateTeacherForm(form) : {}

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleCancel = () => navigate('/dashboard')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSaving) return
    setHasSubmitted(true)
    if (Object.keys(validateTeacherForm(form)).length > 0) {
      showToast('Periksa kembali data akun guru.', 'error')
      return
    }

    setIsSaving(true)
    try {
      const teacher = await api.createTeacherAccount({
        name: form.name.trim(),
        shortName: form.shortName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      showToast(`${teacher.name} sekarang bisa login ke Kiniko.`, 'success', { title: 'Akun guru berhasil dibuat!' })
      navigate('/dashboard')
    } catch (error) {
      showToast(`Akun guru gagal dibuat: ${error.message}`, 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return { form, errors, isSaving, handleInputChange, handleCancel, handleSubmit }
}
