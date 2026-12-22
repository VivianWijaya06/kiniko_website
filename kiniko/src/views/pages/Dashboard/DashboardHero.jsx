import { Icon } from '../../components/Icon/Icon'
import './DashboardHero.css'

/* Ilustrasi SVG: layar kelas berisi kuis, kartu skor murid, dan tombol kirim */
function DashboardArt() {
  return (
    <svg className="dashboard-hero__art" viewBox="0 0 320 210" fill="none" aria-hidden="true">
      <ellipse cx="160" cy="198" rx="110" ry="7" fill="var(--color-primary)" opacity="0.1" />

      {/* Kaki layar */}
      <rect x="146" y="164" width="28" height="22" fill="var(--color-ink-soft)" />
      <rect x="118" y="184" width="84" height="8" rx="4" fill="var(--color-ink-soft)" />

      {/* Layar */}
      <rect x="44" y="14" width="232" height="154" rx="18" fill="var(--color-ink)" />
      <rect x="53" y="23" width="214" height="136" rx="11" fill="#fff" />

      {/* Pertanyaan */}
      <rect x="69" y="38" width="120" height="10" rx="5" fill="var(--color-ink)" opacity="0.85" />
      <rect x="69" y="54" width="78" height="7" rx="3.5" fill="var(--color-ink)" opacity="0.18" />
      <rect x="215" y="36" width="36" height="18" rx="9" fill="var(--color-sun)" />
      <rect x="223" y="43" width="20" height="4" rx="2" fill="var(--color-ink)" opacity="0.7" />

      {/* Pilihan jawaban */}
      <rect x="69" y="74" width="88" height="32" rx="9" fill="var(--color-sky-100)" />
      <circle cx="85" cy="90" r="8" fill="#fff" />
      <rect x="99" y="87" width="44" height="6" rx="3" fill="var(--color-primary)" opacity="0.5" />

      <rect x="163" y="74" width="88" height="32" rx="9" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="1.6" />
      <circle cx="179" cy="90" r="8" fill="var(--color-success)" />
      <path d="m175.4 90.2 2.5 2.5 4.6-4.8" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="193" y="87" width="40" height="6" rx="3" fill="var(--color-success)" opacity="0.55" />

      <rect x="69" y="113" width="88" height="32" rx="9" fill="var(--color-sky-100)" />
      <circle cx="85" cy="129" r="8" fill="#fff" />
      <rect x="99" y="126" width="38" height="6" rx="3" fill="var(--color-primary)" opacity="0.5" />

      <rect x="163" y="113" width="88" height="32" rx="9" fill="var(--color-sky-100)" />
      <circle cx="179" cy="129" r="8" fill="#fff" />
      <rect x="193" y="126" width="48" height="6" rx="3" fill="var(--color-primary)" opacity="0.5" />

      {/* Kartu skor murid */}
      <g className="dashboard-hero__float">
        <rect x="4" y="128" width="116" height="58" rx="14" fill="#fff" stroke="var(--color-line)" />
        <circle cx="26" cy="150" r="10" fill="var(--color-sun)" />
        <circle cx="26" cy="147" r="3.5" fill="var(--color-ink)" opacity="0.75" />
        <path d="M19.5 156a6.5 6.5 0 0 1 13 0" fill="var(--color-ink)" opacity="0.75" />
        <rect x="42" y="143" width="52" height="6" rx="3" fill="var(--color-ink)" opacity="0.8" />
        <rect x="42" y="153" width="34" height="5" rx="2.5" fill="var(--color-ink)" opacity="0.2" />
        <rect x="16" y="170" width="92" height="6" rx="3" fill="var(--color-line)" />
        <rect x="16" y="170" width="70" height="6" rx="3" fill="var(--color-success)" />
      </g>

      {/* Tombol kirim ke layar */}
      <g className="dashboard-hero__float dashboard-hero__float--late">
        <circle cx="284" cy="26" r="22" fill="var(--color-primary)" />
        <path
          d="m275 26 19-8.5-6.5 19-3.5-7.5-9-3Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

export function DashboardHero({ date, greeting, name, subtitle, actions }) {
  return (
    <header className="dashboard-hero">
      <div className="dashboard-hero__text">
        <p className="dashboard-hero__date">
          <Icon name="calendar" size={16} />
          {date}
        </p>
        <h1 className="dashboard-hero__title">
          {greeting}, <span className="dashboard-hero__name">{name}</span>
        </h1>
        <p className="dashboard-hero__subtitle">{subtitle}</p>
        {actions && <div className="dashboard-hero__actions">{actions}</div>}
      </div>
      <DashboardArt />
    </header>
  )
}
