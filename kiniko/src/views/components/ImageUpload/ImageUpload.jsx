import { useRef } from 'react'
import { Icon } from '../Icon/Icon'
import { IMAGE_ACCEPT } from '../../../utils/image'
import { classNames } from '../../../utils/classNames'
import './ImageUpload.css'

export function ImageUpload({ image, onSelect, onRemove, variant = 'dropzone', label = 'gambar' }) {
  const inputRef = useRef(null)

  const openPicker = () => inputRef.current?.click()
  const handleChange = (event) => {
    onSelect(event.target.files?.[0])
    event.target.value = ''
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={IMAGE_ACCEPT}
      className="visually-hidden"
      tabIndex={-1}
      aria-hidden="true"
      onChange={handleChange}
    />
  )

  if (variant === 'inline') {
    return (
      <div className={classNames('image-inline', image && 'has-image')}>
        {fileInput}
        {image ? (
          <img className="image-inline__thumb" src={image} alt={`Pratinjau ${label}`} />
        ) : (
          <span className="image-inline__empty">Belum ada gambar</span>
        )}
        <div className="image-inline__actions">
          {image && (
            <button type="button" className="image-inline__remove" onClick={onRemove} aria-label={`Hapus ${label}`}>
              <Icon name="trash" size={15} />
            </button>
          )}
          <button type="button" className="image-inline__pick" onClick={openPicker} aria-label={`Pilih ${label}`}>
            <Icon name="image" size={15} />
            {image ? 'Ganti' : 'Pilih gambar'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="image-dropzone">
      {fileInput}
      {image ? (
        <div className="image-dropzone__preview">
          <img src={image} alt={`Pratinjau ${label}`} />
          <div className="image-dropzone__overlay">
            <button type="button" onClick={openPicker}>
              <Icon name="upload" size={15} /> Ganti
            </button>
            <button type="button" onClick={onRemove}>
              <Icon name="trash" size={15} /> Hapus
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="image-dropzone__empty" onClick={openPicker}>
          <span className="image-dropzone__icon">
            <Icon name="image" size={22} />
          </span>
          <strong>Upload gambar</strong>
          <small>Klik untuk memilih · maks. 5 MB</small>
        </button>
      )}
    </div>
  )
}
