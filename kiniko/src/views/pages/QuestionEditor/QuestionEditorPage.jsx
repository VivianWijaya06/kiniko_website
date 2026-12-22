import { useParams } from 'react-router'
import { useQuizSets } from '../../../controllers/hooks/useQuizSets'
import { PageHeader } from '../../components/PageHeader/PageHeader'
import { QuizSummaryCard } from '../../components/QuizSummaryCard/QuizSummaryCard'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { AccessState } from '../../components/AccessState/AccessState'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { QuestionEditorCard } from './QuestionEditorCard'
import { EDITOR_MODE, useQuestionEditorController } from '../../../controllers/useQuestionEditorController'
import { ACCESS } from '../../../controllers/quizSetAccess'
import './QuestionEditorPage.css'

const COPY = {
  [EDITOR_MODE.ADD]: {
    title: 'Tambah Soal',
    description: 'Tambahkan soal untuk quiz set yang baru kamu buat',
    secondary: 'Tambahkan Nanti',
  },
  [EDITOR_MODE.EDIT]: {
    title: 'Edit Soal',
    description: 'Ubah, tambah, atau hapus soal dalam quiz set ini',
    secondary: 'Batal',
  },
}

export function QuestionEditorPage({ mode }) {
  const { quizSetId } = useParams()
  const { loading } = useQuizSets()
  if (loading) return <p role="status">Memuat quiz set…</p>
  return <QuestionEditorReady key={quizSetId} mode={mode} />
}

function QuestionEditorReady({ mode }) {
  const editor = useQuestionEditorController(mode)
  const copy = COPY[mode]

  const header = <PageHeader title={copy.title} description={copy.description} onBack={editor.cancel} icon="question" />

  if (editor.access !== ACCESS.READY) {
    return (
      <>
        {header}
        <AccessState access={editor.access} />
      </>
    )
  }

  return (
    <div className="question-page">
      {header}

      <QuizSummaryCard
        quizSet={editor.quizSet}
        action={
          <Button variant="secondary" icon="edit" onClick={editor.editInfo}>
            Ubah informasi
          </Button>
        }
      />

      <section className="question-page__panel card" aria-labelledby="question-panel-title">
        <div className="question-page__panel-head">
          <h2 id="question-panel-title">Daftar Soal</h2>
          <span className="question-page__counter">
            <strong>{editor.questions.length}</strong> / {editor.maxQuestions} Soal
          </span>
        </div>

        {editor.questions.length > 0 ? (
          <div className="question-page__list">
            {editor.questions.map((question, index) => (
              <QuestionEditorCard
                key={question.id}
                question={question}
                number={index + 1}
                optionCount={editor.optionCount}
                errors={editor.errors[question.id]}
                handlers={editor}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="question"
            title="Belum ada soal"
            description="Semua soal sudah dihapus. Tambahkan soal baru atau simpan untuk mengosongkan quiz set."
          />
        )}

        <button type="button" className="question-page__add" onClick={editor.addQuestion} disabled={!editor.canAddMore}>
          <Icon name="plus" size={20} />
          {editor.canAddMore ? 'Tambah Soal' : `Batas ${editor.maxQuestions} soal tercapai`}
        </button>
      </section>

      <ActionBar
        info={
          <>
            Mode <strong>{editor.quizSet.mode.label}</strong> memakai {editor.optionCount} pilihan jawaban.
          </>
        }
      >
        <Button variant="secondary" size="lg" onClick={editor.cancel} disabled={editor.isSaving}>
          {copy.secondary}
        </Button>
        <Button
          size="lg"
          icon="check"
          onClick={editor.save}
          disabled={!editor.canSave}
          isLoading={editor.isSaving}
        >
          {editor.isSaving ? 'Menyimpan soal…' : 'Simpan Soal'}
        </Button>
      </ActionBar>

      <ConfirmModal
        isOpen={editor.isDeleteOpen}
        title="Anda yakin ingin hapus soal ini?"
        description="Soal akan terhapus, dan Anda perlu membuat ulang soal yang baru."
        confirmLabel="Hapus"
        icon="trash"
        onCancel={editor.cancelDeleteQuestion}
        onConfirm={editor.confirmDeleteQuestion}
      />

      <ConfirmModal
        isOpen={editor.isLeaveOpen}
        title="Tinggalkan halaman ini?"
        description="Perubahan soal yang belum disimpan akan hilang."
        confirmLabel="Tinggalkan"
        cancelLabel="Tetap di sini"
        onCancel={editor.stayOnPage}
        onConfirm={editor.discardAndLeave}
      />
    </div>
  )
}
