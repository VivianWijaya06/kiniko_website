import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './Button.css'

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  isLoading = false,
  fullWidth = false,
  iconOnly = false,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}) {
  return (
    <button
      type={type}
      className={classNames(
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        fullWidth && 'btn--full',
        iconOnly && 'btn--icon-only',
        isLoading && 'btn--loading',
        className,
      )}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {isLoading ? <span className="btn__spinner" aria-hidden="true" /> : icon && <Icon name={icon} size={18} />}
      {children && <span className="btn__label">{children}</span>}
      {iconRight && !isLoading && <Icon name={iconRight} size={17} />}
    </button>
  )
}
