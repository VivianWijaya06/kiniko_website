import { Icon } from '../../components/Icon/Icon'
import { Tag } from '../../components/Tag/Tag'
import { classNames } from '../../../utils/classNames'
import { padNumber } from '../../../utils/format'
import './QuestionPreviewCard.css'

export function QuestionPreviewCard({ question }) {
  return (
    <article className="question-preview card">
      <header className="question-preview__header">
        <span className="question-preview__number">Soal {padNumber(question.number)}</span>
        {!question.hasAnswerKey && (
          <Tag variant="warning" icon="alert">
            Kunci jawaban belum dipilih
          </Tag>
        )}
      </header>

      <div className="question-preview__body">
        <div className="question-preview__question">
          <p>{question.text}</p>
          {question.image && <img src={question.image} alt={`Gambar soal ${question.number}`} />}
        </div>

        <ul className={`question-preview__options question-preview__options--${question.activeOptions.length}`}>
          {question.activeOptions.map((option, index) => {
            const isCorrect = question.correctIndex === index
            return (
              <li key={option.label} className={classNames('question-preview__option', isCorrect && 'is-correct')}>
                <span className="question-preview__letter">{option.label}</span>
                <span className="question-preview__answer">
                  {option.image && <img src={option.image} alt={`Gambar jawaban ${option.label}`} />}
                  {option.text && <span>{option.text}</span>}
                </span>
                {isCorrect && (
                  <span className="question-preview__check" title="Jawaban benar">
                    <Icon name="check" size={14} strokeWidth={2.6} label="Jawaban benar" />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </article>
  )
}
