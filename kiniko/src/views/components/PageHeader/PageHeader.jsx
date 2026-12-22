import { Icon } from '../Icon/Icon'
import './PageHeader.css'

function HeaderArt({ icon }) {
  return (
    <div className="page-header__art" aria-hidden="true">
      <span className="page-header__art-back" />
      <span className="page-header__art-main">
        <Icon name={icon} size={44} strokeWidth={1.7} />
      </span>
      <span className="page-header__art-dot" />
    </div>
  )
}

export function PageHeader({ eyebrow, title, description, onBack, backLabel = 'Kembali', actions, icon = 'layers' }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {onBack ? (
          <button type="button" className="page-header__pill page-header__back" onClick={onBack}>
            <Icon name="arrowLeft" size={16} />
            {backLabel}
          </button>
        ) : (
          eyebrow && <p className="page-header__pill">{eyebrow}</p>
        )}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
      {icon && <HeaderArt icon={icon} />}
    </header>
  )
}
