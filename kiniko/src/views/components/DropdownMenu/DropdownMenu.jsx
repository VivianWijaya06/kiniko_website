import { useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './DropdownMenu.css'

export function DropdownMenu({ items, label = 'Menu lainnya', align = 'right' }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const menuId = useId()

  useDismiss(isOpen, containerRef, () => setIsOpen(false))

  const select = (item) => {
    setIsOpen(false)
    item.onSelect()
  }

  return (
    <div className="dropdown-menu" ref={containerRef}>
      <button
        type="button"
        className={classNames('dropdown-menu__trigger', isOpen && 'is-open')}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Icon name="more" size={20} />
      </button>
      {isOpen && (
        <ul id={menuId} className={classNames('dropdown-menu__list', `dropdown-menu__list--${align}`)} role="menu">
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className={classNames('dropdown-menu__item', item.tone && `dropdown-menu__item--${item.tone}`)}
                onClick={() => select(item)}
              >
                {item.icon && <Icon name={item.icon} size={17} />}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
