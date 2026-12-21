import { classNames } from '../../../utils/classNames'
import './Logo.css'

export function Logo({ size = 'md' }) {
  return (
    <span className={classNames('logo', `logo--${size}`)}>
      <span className="logo__mark" aria-hidden="true">
        <span className="logo__k">k</span>
        <span className="logo__spark" />
      </span>
      <span className="logo__word">
        kiniko<span className="logo__dot">.</span>
      </span>
    </span>
  )
}
