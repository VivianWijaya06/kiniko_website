import { FormField } from '../../components/FormField/FormField'
import { ImageUpload } from '../../components/ImageUpload/ImageUpload'
import { Icon } from '../../components/Icon/Icon'
import { AnswerOptionField } from './AnswerOptionField'
import { questionElementId } from '../../../controllers/useQuestionEditorController'
import { classNames } from '../../../utils/classNames'
import { padNumber } from '../../../utils/format'
import './QuestionEditorCard.css'

export function QuestionEditorCard({ question, number, optionCount, errors = {}, handlers }) {
  const hasErrors = Object.keys(errors).length > 0
  const textId = `${question.id}-text`
  const activeOptions = question.options.slice(0, optionCount)

  return (
    <article id={questionElementId(question.id)} className={classNames('question-editor', hasErrors && 'has-errors')}>
      <header className="question-editor__header">
        <h3>Soal {padNumber(number)}</h3>
        <button
          type="button"
          className="question-editor__delete"
          onClick={() => handlers.requestDeleteQuestion(question.id)}
        >
          <Icon name="trash" size={16} />
          Hapus Soal
        </button>
      </header>

      <div className="question-editor__body">
        <div className="question-editor__prompt">
          <FormField label="Pertanyaan" htmlFor={textId} required error={errors.text}>
            <textarea
              id={textId}
              className={classNames('input', errors.text && 'input--error')}
              placeholder="Contoh: Berapakah hasil dari 2 + 2?"
              value={question.text}
              maxLength={240}
              onChange={(event) => handlers.changeQuestionText(question.id, event.target.value)}
              aria-invalid={Boolean(errors.text) || undefined}
            />
          </FormField>
          <FormField label="Gambar Soal (opsional)">
            <ImageUpload
              image={question.image}
              label={`gambar soal ${number}`}
              onSelect={(file) => handlers.setQuestionImage(question.id, file)}
              onRemove={() => handlers.removeQuestionImage(question.id)}
            />
          </FormField>
        </div>

        <fieldset className="question-editor__answers">
          <legend>
            Pilih Jawaban<span className="form-field__required">*</span>{' '}
            <span className="question-editor__legend-hint">(pilih satu sebagai jawaban benar)</span>
          </legend>
          <div className={classNames('question-editor__options', `question-editor__options--${optionCount}`)}>
            {activeOptions.map((option, index) => (
              <AnswerOptionField
                key={option.label}
                questionId={question.id}
                option={option}
                index={index}
                isCorrect={question.correctIndex === index}
                error={errors.options?.[index]}
                onChooseCorrect={(optionIndex) => handlers.chooseCorrectAnswer(question.id, optionIndex)}
                onTextChange={(optionIndex, text) => handlers.changeOptionText(question.id, optionIndex, text)}
                onImageSelect={(optionIndex, file) => handlers.setOptionImage(question.id, optionIndex, file)}
                onImageRemove={(optionIndex) => handlers.removeOptionImage(question.id, optionIndex)}
              />
            ))}
          </div>
          {errors.correctIndex && (
            <p className="form-field__error">
              <Icon name="alert" size={14} strokeWidth={2} />
              {errors.correctIndex}
            </p>
          )}
        </fieldset>
      </div>
    </article>
  )
}
