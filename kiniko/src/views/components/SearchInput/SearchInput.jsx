import { Icon } from '../Icon/Icon'
import './SearchInput.css'

export function SearchInput({ value, onChange, placeholder = 'Cari…', label = 'Cari' }) {
  return (
    <div className="search-input">
      <Icon name="search" size={19} className="search-input__icon" />
      <input
        type="search"
        className="input search-input__field"
        value={value}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" className="search-input__clear" onClick={() => onChange('')} aria-label="Hapus pencarian">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  )
}
