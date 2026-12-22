import { classNames } from '../../../utils/classNames'
import './Logo.css'

export function Logo({ size = 'md' }) {
  return <img className={classNames('logo', `logo--${size}`)} src="/logo.png" alt="Kiniko" />
}
