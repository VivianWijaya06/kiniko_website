import { Icon } from '../../components/Icon/Icon'
import './DashboardHero.css'

export function DashboardHero({ date, title, greeting }) {
  return (
    <header className="dashboard-hero">
      <div className="dashboard-hero__text">
        <p className="dashboard-hero__date">{date}</p>
        <h1 className="dashboard-hero__title">{title}</h1>
        <p className="dashboard-hero__greeting">{greeting}</p>
      </div>

      <div className="dashboard-hero__art" aria-hidden="true">
        <span className="dashboard-hero__bubble dashboard-hero__bubble--lg" />
        <span className="dashboard-hero__bubble dashboard-hero__bubble--md" />
        <span className="dashboard-hero__bubble dashboard-hero__bubble--sm" />
        <span className="dashboard-hero__screen">
          <Icon name="tv" size={44} strokeWidth={1.6} />
        </span>
        <span className="dashboard-hero__spark">
          <Icon name="sparkle" size={18} strokeWidth={1.8} />
        </span>
      </div>
    </header>
  )
}
