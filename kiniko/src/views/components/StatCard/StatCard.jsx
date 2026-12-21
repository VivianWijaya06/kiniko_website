import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './StatCard.css'

export function StatCard({ icon, value, label, caption, tone = 'sky', status }) {
  return (
    <article className={classNames('stat-card', `tone-${tone}`)}>
      <div className="stat-card__icon">
        <Icon name={icon} size={24} />
      </div>
      <div className="stat-card__body">
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
      {(caption || status) && (
        <p className="stat-card__caption">
          {status && <span className="stat-card__status" aria-hidden="true" />}
          {caption}
        </p>
      )}
    </article>
  )
}
