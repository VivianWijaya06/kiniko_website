import { Icon } from '../../components/Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './DashboardStats.css'

export function DashboardStats({ items }) {
  return (
    <section className="dash-stats" aria-label="Ringkasan aktivitas">
      {items.map((item) => (
        <div key={item.label} className="dash-stats__item">
          <div className="dash-stats__head">
            <span className="dash-stats__label">{item.label}</span>
            <span className="dash-stats__icon" aria-hidden="true">
              <Icon name={item.icon} size={18} />
            </span>
          </div>
          <p className="dash-stats__value">
            {item.value}
            {item.unit && <span className="dash-stats__unit">{item.unit}</span>}
          </p>
          <div className="dash-stats__caption">
            {item.status !== undefined && (
              <span className={classNames('dash-stats__status', item.status && 'is-online')}>
                <i aria-hidden="true" />
                {item.status ? 'Terhubung' : 'Tidak terhubung'}
              </span>
            )}
            <span>{item.caption}</span>
          </div>
        </div>
      ))}
    </section>
  )
}
