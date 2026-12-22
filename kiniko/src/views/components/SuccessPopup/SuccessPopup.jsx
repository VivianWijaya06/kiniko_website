import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import './SuccessPopup.css'

export function SuccessPopup({ popup, onClose }) {
  useEffect(() => {
    if (!popup) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === 'Enter') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [popup, onClose])

  if (!popup) return null

  return createPortal(
    <div className="success-popup-backdrop" onMouseDown={onClose}>
      <div
        key={popup.id}
        className="success-popup"
        role="alertdialog"
        aria-live="assertive"
        aria-labelledby="success-popup-title"
        aria-describedby="success-popup-message"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="success-popup__badge" aria-hidden="true">
          <svg viewBox="0 0 52 52" width="52" height="52">
            <circle className="success-popup__circle" cx="26" cy="26" r="23" fill="none" />
            <path className="success-popup__check" fill="none" d="M15 27l7.5 7.5L37.5 19" />
          </svg>
        </span>
        <h2 id="success-popup-title" className="success-popup__title">
          {popup.title}
        </h2>
        {popup.message && (
          <p id="success-popup-message" className="success-popup__message">
            {popup.message}
          </p>
        )}
        <button type="button" className="success-popup__button" onClick={onClose}>
          Oke
        </button>
      </div>
    </div>,
    document.body,
  )
}
