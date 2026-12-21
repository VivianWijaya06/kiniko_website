import { Icon } from '../../components/Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './GameModeOption.css'

export function GameModeOption({ mode, isSelected, hasError, onSelect }) {
  return (
    <label className={classNames('mode-option', isSelected && 'is-selected', hasError && 'has-error')}>
      <input
        type="radio"
        name="modeId"
        value={mode.id}
        checked={isSelected}
        onChange={() => onSelect(mode.id)}
        className="visually-hidden"
      />
      <span className="mode-option__art" aria-hidden="true">
        <Icon name={mode.icon} size={34} strokeWidth={1.6} />
      </span>
      <span className="mode-option__text">
        <strong>{mode.label}</strong>
        <span>{mode.description}</span>
        <small>{mode.optionCount} Pilihan Jawaban</small>
      </span>
      <span className="mode-option__check" aria-hidden="true">
        <Icon name="check" size={14} strokeWidth={2.6} />
      </span>
    </label>
  )
}
