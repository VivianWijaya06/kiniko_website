import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './Toast.css'

const TOAST_ICONS = { success: 'check', error: 'alert', info: 'info' }

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="toast-viewport" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={classNames('toast', `toast--${toast.type}`)}>
          <span className="toast__icon">
            <Icon name={TOAST_ICONS[toast.type] ?? 'info'} size={16} strokeWidth={2.2} />
          </span>
          <p className="toast__message">{toast.message}</p>
          <button
            type="button"
            className="toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Tutup notifikasi"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      ))}
    </div>
  )
}
