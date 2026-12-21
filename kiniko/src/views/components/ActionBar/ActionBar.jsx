import './ActionBar.css'

export function ActionBar({ info, children }) {
  return (
    <div className="action-bar">
      <div className="action-bar__inner">
        <div className="action-bar__info">{info}</div>
        <div className="action-bar__buttons">{children}</div>
      </div>
    </div>
  )
}
