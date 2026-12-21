import { useState } from 'react'
import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './PasswordInput.css'

export function PasswordInput({ id, hasError, ...rest }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="password-input">
      <input
        id={id}
        name={id}
        type={isVisible ? 'text' : 'password'}
        className={classNames('input', hasError && 'input--error')}
        autoComplete="new-password"
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${id}-error` : undefined}
        {...rest}
      />
      <button
        type="button"
        className="password-input__toggle"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={isVisible ? 'Sembunyikan password' : 'Tampilkan password'}
      >
        <Icon name={isVisible ? 'eyeOff' : 'eye'} size={19} />
      </button>
    </div>
  )
}
