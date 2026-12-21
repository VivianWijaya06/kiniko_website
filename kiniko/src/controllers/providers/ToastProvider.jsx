import { useCallback, useMemo, useState } from 'react'
import { ToastContext } from '../context/ToastContext'
import { ToastViewport } from '../../views/components/Toast/ToastViewport'
import { createId } from '../../utils/id'

const TOAST_DURATION_MS = 3200

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((toastId) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId))
  }, [])

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = createId('toast')
      setToasts((current) => [...current.slice(-2), { id, message, type }])
      window.setTimeout(() => dismissToast(id), TOAST_DURATION_MS)
    },
    [dismissToast],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}
