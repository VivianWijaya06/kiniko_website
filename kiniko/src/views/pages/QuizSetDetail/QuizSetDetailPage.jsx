import { PageHeader } from '../../components/PageHeader/PageHeader'
import { QuizCover } from '../../components/QuizCover/QuizCover'
import { QuizSetActionModals } from '../../components/QuizSetActionModals/QuizSetActionModals'
import { AccessState } from '../../components/AccessState/AccessState'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { QuestionPreviewCard } from './QuestionPreviewCard'
import { useQuizSetDetailController } from '../../../controllers/useQuizSetDetailController'
import { ACCESS } from '../../../controllers/quizSetAccess'
import { formatDate } from '../../../utils/format'
import './QuizSetDetailPage.css'

export function QuizSetDetailPage() {
  const page = useQuizSetDetailController()

  if (page.loading) return null
  const { quizSet, actions } = page

  const header = (
    <PageHeader
      title="Detail Quiz Set"
      description="Lihat soal dalam quiz set dan kirim ke layar kelas."
      onBack={page.goBack}
      icon="eye"
    />
  )

  if (!quizSet) {
    return (
      <>
        {header}
        <AccessState access={ACCESS.NOT_FOUND} />
      </>
    )
  }

  const facts = [
    { icon: quizSet.subject.icon, label: 'Mata Pelajaran', value: quizSet.subject.label },
    { icon: 'classroom', label: 'Kelas', value: quizSet.grade.label },
    { icon: quizSet.mode.icon, label: 'Mode Permainan', value: quizSet.mode.label },
    { icon: 'question', label: 'Jumlah Soal', value: `${quizSet.questionCount} Soal` },
  ]

  return (
    <>
      {header}

      <section className="detail-hero card" aria-label="Informasi quiz set">
        <div className="detail-hero__top">
          <QuizCover subject={quizSet.subject} size="lg" />
          <div className="detail-hero__info">
            <h2>{quizSet.title}</h2>
            <p>Terakhir diubah {formatDate(quizSet.updatedAt)}</p>
            <p>
              Oleh: <strong>{quizSet.teacherName}</strong>
              {quizSet.isOwner && ' (kamu)'}
            </p>
            {quizSet.lastSentAt && (
              <p className="detail-hero__sent">
                <Icon name="tv" size={15} /> Terakhir dikirim ke TV {formatDate(quizSet.lastSentAt)}
              </p>
            )}
          </div>
          <div className="detail-hero__actions">
            {quizSet.isOwner && (
              <>
                <Button variant="secondary" icon="edit" onClick={() => actions.editInfo(quizSet)}>
                  Ubah informasi
                </Button>
                <Button variant="secondary" icon="question" onClick={() => actions.editQuestions(quizSet)}>
                  {quizSet.questionCount > 0 ? 'Edit Soal' : 'Tambah Soal'}
                </Button>
              </>
            )}
            <Button
              icon="tv"
              onClick={() => actions.send.open(quizSet)}
              disabled={quizSet.questionCount === 0}
              isLoading={actions.send.preparingId === quizSet.id}
            >
              {actions.send.preparingId === quizSet.id ? 'Memuat layar…' : 'Kirim ke TV'}
            </Button>
          </div>
        </div>

        <dl className="detail-hero__facts">
          {facts.map((fact) => (
            <div key={fact.label} className="detail-hero__fact">
              <span className="detail-hero__fact-icon">
                <Icon name={fact.icon} size={20} />
              </span>
              <div>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="detail-questions" aria-labelledby="question-list-title">
        <div className="detail-questions__head">
          <h2 id="question-list-title">Daftar Soal</h2>
          <span>{quizSet.questionCount} soal</span>
        </div>

        {quizSet.needsReviewCount > 0 && (
          <p className="detail-questions__notice" role="status">
            <Icon name="alert" size={18} />
            {quizSet.needsReviewCount} soal belum punya kunci jawaban setelah mode permainan diubah.
            {quizSet.isOwner && ' Pilih ulang lewat Edit Soal sebelum mengirim ke TV.'}
          </p>
        )}

        {page.questions.length > 0 ? (
          <div className="detail-questions__list">
            {page.questions.map((question) => (
              <QuestionPreviewCard key={question.id} question={question} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="question"
            title="Belum ada soal"
            description={
              quizSet.isOwner
                ? 'Tambahkan soal agar quiz set ini bisa dimainkan di kelas.'
                : 'Pembuat quiz set ini belum menambahkan soal.'
            }
            action={
              quizSet.isOwner && (
                <Button icon="plus" onClick={page.addQuestions}>
                  Tambah Soal
                </Button>
              )
            }
          />
        )}
      </section>

      <QuizSetActionModals actions={actions} />
    </>
  )
}
