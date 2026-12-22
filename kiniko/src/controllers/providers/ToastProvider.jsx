import { useCallback, useMemo, useRef, useState } from 'react'
import { ToastContext } from '../context/ToastContext'
import { ToastViewport } from '../../views/components/Toast/ToastViewport'
import { SuccessPopup } from '../../views/components/SuccessPopup/SuccessPopup'
import { createId } from '../../utils/id'

const TOAST_DURATION_MS = 3200
const SUCCESS_POPUP_DURATION_MS = 2800

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [popup, setPopup] = useState(null)
  const popupTimerRef = useRef(null)

  const dismissToast = useCallback((toastId) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId))
  }, [])

  const closePopup = useCallback(() => {
    window.clearTimeout(popupTimerRef.current)
    setPopup(null)
  }, [])

  /**
   * showToast(message, type, options)
   * - type 'success' → pop-up di tengah layar (options.title = judul pop-up)
   * - type 'error' / 'info' → toast kecil di pojok kanan bawah
   */
  const showToast = useCallback(
    (message, type = 'success', options = {}) => {
      if (type === 'success') {
        window.clearTimeout(popupTimerRef.current)
        setPopup({ id: createId('popup'), title: options.title ?? 'Berhasil!', message })
        popupTimerRef.current = window.setTimeout(() => setPopup(null), SUCCESS_POPUP_DURATION_MS)
        return
      }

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
      <SuccessPopup popup={popup} onClose={closePopup} />
    </ToastContext.Provider>
  )
}
