import { QuizCover } from '../QuizCover/QuizCover'
import { Tag, TagList } from '../Tag/Tag'
import './QuizSummaryCard.css'

export function QuizSummaryCard({ quizSet, action }) {
  return (
    <section className="quiz-summary card" aria-label="Informasi quiz set">
      <QuizCover subject={quizSet.subject} size="md" />
      <div className="quiz-summary__info">
        <h2 className="quiz-summary__title">{quizSet.title}</h2>
        <TagList>
          <Tag>{quizSet.subject.label}</Tag>
          <Tag>{quizSet.grade.label}</Tag>
          <Tag variant="accent" icon={quizSet.mode.icon}>
            {quizSet.mode.label}
          </Tag>
        </TagList>
        <p className="quiz-summary__meta">
          Oleh: <strong>{quizSet.teacherName}</strong>
          {quizSet.isOwner && ' (kamu)'}
        </p>
      </div>
      {action && <div className="quiz-summary__action">{action}</div>}
    </section>
  )
}
