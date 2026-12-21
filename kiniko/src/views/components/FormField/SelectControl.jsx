import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './FormField.css'

export function SelectControl({ id, name, value, onChange, options, placeholder, hasError }) {
  return (
    <div className="select-control">
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required
        className={classNames('input', hasError && 'input--error')}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${id}-error` : undefined}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={18} className="select-control__chevron" />
    </div>
  )
}
