import { Icon } from '../Icon/Icon'
import './FormField.css'

export function FormField({ label, htmlFor, required = false, hint, error, aside, children }) {
  return (
    <div className="form-field">
      {label && (
        <div className="form-field__label-row">
          <label className="form-field__label" htmlFor={htmlFor}>
            {label}
            {required && (
              <span className="form-field__required" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p className="form-field__error" id={htmlFor ? `${htmlFor}-error` : undefined}>
          <Icon name="alert" size={14} strokeWidth={2} />
          {error}
        </p>
      ) : (
        hint && <p className="form-field__hint">{hint}</p>
      )}
    </div>
  )
}
