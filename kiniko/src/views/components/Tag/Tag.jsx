import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './Tag.css'

export function Tag({ children, icon, variant = 'neutral' }) {
  return (
    <span className={classNames('tag', `tag--${variant}`)}>
      {icon && <Icon name={icon} size={13} strokeWidth={2} />}
      {children}
    </span>
  )
}

export function TagList({ children }) {
  return <div className="tag-list">{children}</div>
}
