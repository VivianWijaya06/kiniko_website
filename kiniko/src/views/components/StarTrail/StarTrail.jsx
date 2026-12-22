const STAR = 'M0-24 7-8 24-6 11 6 15 23 0 14-15 23-11 6-24-6-7-8Z'

/* Bintang yang memantul, diambil dari motif di atas logo. */
export function StarTrail({ className }) {
  return (
    <svg className={className} viewBox="0 0 280 130" fill="none" aria-hidden="true">
      <path
        d="M62 88C84 58 116 58 134 84C152 40 184 26 212 38"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="var(--color-sun)" stroke="var(--color-sun)" strokeWidth="8" strokeLinejoin="round">
        <path d={STAR} transform="translate(34 92) rotate(-10) scale(0.8)" />
        <path d={STAR} transform="translate(242 46) rotate(12) scale(1.1)" />
      </g>
    </svg>
  )
}
