import { Icon } from '../Icon/Icon'
import './PageHeader.css'

export function PageHeader({ eyebrow, title, description, onBack, backLabel = 'Kembali', actions }) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {onBack && (
          <button type="button" className="page-header__back" onClick={onBack} aria-label={backLabel}>
            <Icon name="arrowLeft" size={20} />
          </button>
        )}
        <div className="page-header__text">
          {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
          <h1 className="page-header__title">{title}</h1>
          {description && <p className="page-header__description">{description}</p>}
        </div>
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}
