import { Button } from '../Button/Button'
import { DropdownMenu } from '../DropdownMenu/DropdownMenu'
import { QuizCover } from '../QuizCover/QuizCover'
import { Tag, TagList } from '../Tag/Tag'
import { formatDate } from '../../../utils/format'
import './QuizSetCard.css'

export function QuizSetCard({ quizSet, isPreparingSend = false, onView, onSend, onEditInfo, onEditQuestions, onDelete }) {
  const isEmpty = quizSet.questionCount === 0

  const menuItems = [
    { label: 'Ubah informasi', icon: 'edit', onSelect: () => onEditInfo(quizSet) },
    { label: isEmpty ? 'Tambah soal' : 'Edit soal', icon: 'question', onSelect: () => onEditQuestions(quizSet) },
    { label: 'Hapus quiz set', icon: 'trash', tone: 'danger', onSelect: () => onDelete(quizSet) },
  ]

  return (
    <article className="quiz-set-card">
      <button
        type="button"
        className="quiz-set-card__cover"
        onClick={() => onView(quizSet)}
        aria-label={`Buka ${quizSet.title}`}
        tabIndex={-1}
      >
        <QuizCover subject={quizSet.subject} />
      </button>

      <div className="quiz-set-card__info">
        <div className="quiz-set-card__title-row">
          <h3 className="quiz-set-card__title">
            <button type="button" onClick={() => onView(quizSet)}>
              {quizSet.title}
            </button>
          </h3>
          {isEmpty && <Tag variant="warning">Belum ada soal</Tag>}
          {!isEmpty && quizSet.needsReviewCount > 0 && (
            <Tag variant="warning" icon="alert">
              {quizSet.needsReviewCount} soal perlu dicek
            </Tag>
          )}
        </div>
        <TagList>
          <Tag>{quizSet.subject.label}</Tag>
          <Tag>{quizSet.grade.label}</Tag>
          <Tag variant="accent" icon={quizSet.mode.icon}>
            {quizSet.mode.label}
          </Tag>
        </TagList>
        <p className="quiz-set-card__meta">
          <span>
            Oleh: <strong>{quizSet.teacherName}</strong>
            {quizSet.isOwner && ' (kamu)'}
          </span>
          <span className="quiz-set-card__dot quiz-set-card__date" aria-hidden="true" />
          <span className="quiz-set-card__date">Terakhir diubah {formatDate(quizSet.updatedAt)}</span>
          <span className="quiz-set-card__dot" aria-hidden="true" />
          <span>{quizSet.questionCount} Soal</span>
        </p>
      </div>

      <div className="quiz-set-card__actions">
        <Button variant="secondary" onClick={() => onView(quizSet)}>
          Lihat Soal
        </Button>
        <Button
          icon="send"
          onClick={() => onSend(quizSet)}
          disabled={isEmpty}
          isLoading={isPreparingSend}
          title={isEmpty ? 'Tambahkan soal dulu' : undefined}
        >
          {isPreparingSend ? 'Memuat…' : 'Kirim Soal'}
        </Button>
        {quizSet.isOwner ? (
          <DropdownMenu items={menuItems} label={`Menu lainnya untuk ${quizSet.title}`} />
        ) : (
          <span className="quiz-set-card__menu-spacer" aria-hidden="true" />
        )}
      </div>
    </article>
  )
}
