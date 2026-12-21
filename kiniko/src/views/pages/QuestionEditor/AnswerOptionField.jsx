import { ImageUpload } from '../../components/ImageUpload/ImageUpload'
import { Icon } from '../../components/Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './AnswerOptionField.css'

export function AnswerOptionField({
  questionId,
  option,
  index,
  isCorrect,
  error,
  onChooseCorrect,
  onTextChange,
  onImageSelect,
  onImageRemove,
}) {
  const inputId = `${questionId}-option-${option.label}`

  return (
    <div className={classNames('answer-option', isCorrect && 'is-correct', error && 'has-error')}>
      <label className="answer-option__radio" title="Tandai sebagai jawaban benar">
        <input
          type="radio"
          name={`correct-${questionId}`}
          checked={isCorrect}
          onChange={() => onChooseCorrect(index)}
          aria-label={`Jawaban ${option.label} benar`}
        />
        <span className="answer-option__radio-mark" aria-hidden="true">
          <Icon name="check" size={13} strokeWidth={3} />
        </span>
      </label>

      <span className="answer-option__letter" aria-hidden="true">
        {option.label}
      </span>

      <div className="answer-option__fields">
        <input
          id={inputId}
          className={classNames('input', error && 'input--error')}
          value={option.text}
          placeholder={`Teks jawaban ${option.label} (opsional jika ada gambar)`}
          aria-label={`Teks jawaban ${option.label}`}
          onChange={(event) => onTextChange(index, event.target.value)}
        />
        <ImageUpload
          variant="inline"
          image={option.image}
          label={`gambar jawaban ${option.label}`}
          onSelect={(file) => onImageSelect(index, file)}
          onRemove={() => onImageRemove(index)}
        />
        {error && <p className="answer-option__error">{error}</p>}
      </div>
    </div>
  )
}
