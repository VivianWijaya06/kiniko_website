import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './QuizCover.css'

export function QuizCover({ subject, size = 'md' }) {
  const iconSize = { sm: 20, md: 28, lg: 34 }[size]
  return (
    <div className={classNames('quiz-cover', `quiz-cover--${size}`, `tone-${subject.tone}`)} aria-hidden="true">
      <Icon name={subject.icon} size={iconSize} strokeWidth={1.9} />
      <span className="quiz-cover__dot" />
    </div>
  )
}
