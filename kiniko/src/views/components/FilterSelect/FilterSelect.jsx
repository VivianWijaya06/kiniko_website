import { useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './FilterSelect.css'

export function FilterSelect({ placeholder, value, options, onChange, icon }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const listId = useId()

  const selected = options.find((option) => option.value === value)
  const isActive = Boolean(value)

  useDismiss(isOpen, containerRef, () => setIsOpen(false))

  const choose = (optionValue) => {
    onChange(optionValue)
    setIsOpen(false)
  }

  return (
    <div className="filter-select" ref={containerRef}>
      <button
        type="button"
        className={classNames('filter-select__trigger', isActive && 'is-active', isOpen && 'is-open')}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        {icon && <Icon name={icon} size={18} />}
        <span className="filter-select__value">{isActive ? selected?.label : placeholder}</span>
        <Icon name="chevronDown" size={18} className="filter-select__chevron" />
      </button>

      {isOpen && (
        <ul id={listId} className="filter-select__list" role="listbox" aria-label={placeholder}>
          {options.map((option) => {
            const isSelected = option.value === value
            return (
              <li key={option.value || 'all'} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  className={classNames('filter-select__option', isSelected && 'is-selected')}
                  onClick={() => choose(option.value)}
                >
                  <span>{option.label}</span>
                  {isSelected && <Icon name="check" size={17} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
