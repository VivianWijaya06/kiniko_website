import { useParams } from 'react-router'
import { useQuizSets } from '../../../controllers/hooks/useQuizSets'
import { PageHeader } from '../../components/PageHeader/PageHeader'
import { FormField } from '../../components/FormField/FormField'
import { SelectControl } from '../../components/FormField/SelectControl'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { AccessState } from '../../components/AccessState/AccessState'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { GameModeOption } from './GameModeOption'
import { useQuizSetFormController } from '../../../controllers/useQuizSetFormController'
import { ACCESS } from '../../../controllers/quizSetAccess'
import { classNames } from '../../../utils/classNames'
import './QuizSetFormPage.css'

const TITLE_LIMIT = 60

export function QuizSetFormPage() {
  const { quizSetId } = useParams()
  const { loading } = useQuizSets()
  if (quizSetId && loading) return <p role="status">Memuat quiz set…</p>
  return <QuizSetFormReady key={quizSetId ?? 'new'} />
}

function QuizSetFormReady() {
  const page = useQuizSetFormController()
  const { form, errors } = page

  const header = (
    <PageHeader
      title={page.isEditMode ? 'Ubah Informasi Quiz Set' : 'Buat Quiz Set'}
      description={
        page.isEditMode ? 'Perbarui detail quiz set kamu' : 'Buat quiz set baru untuk mata pelajaran tertentu'
      }
      onBack={page.handleCancel}
      icon={page.isEditMode ? 'edit' : 'plus'}
    />
  )

  if (page.access !== ACCESS.READY) {
    return (
      <>
        {header}
        <AccessState access={page.access} />
      </>
    )
  }

  return (
    <form className="quiz-form" onSubmit={page.handleSubmit} noValidate>
      {header}

      <section className="quiz-form__card card" aria-labelledby="quiz-info-title">
        <h2 id="quiz-info-title" className="quiz-form__card-title">
          Informasi Quiz Set
        </h2>

        <FormField
          label="Nama Quiz Set"
          htmlFor="title"
          required
          error={errors.title}
          aside={
            <span className="quiz-form__counter">
              {form.title.length}/{TITLE_LIMIT}
            </span>
          }
        >
          <input
            id="title"
            name="title"
            className={classNames('input', errors.title && 'input--error')}
            placeholder="Contoh: IPA Seru"
            maxLength={TITLE_LIMIT}
            value={form.title}
            onChange={page.handleInputChange}
            aria-invalid={Boolean(errors.title) || undefined}
            aria-describedby={errors.title ? 'title-error' : undefined}
            autoFocus={!page.isEditMode}
          />
        </FormField>

        <div className="quiz-form__row">
          <FormField label="Mata Pelajaran" htmlFor="subjectId" required error={errors.subjectId}>
            <SelectControl
              id="subjectId"
              name="subjectId"
              value={form.subjectId}
              onChange={page.handleInputChange}
              options={page.subjects}
              placeholder="Pilih Mata Pelajaran"
              hasError={Boolean(errors.subjectId)}
            />
          </FormField>
          <FormField label="Kelas" htmlFor="gradeId" required error={errors.gradeId}>
            <SelectControl
              id="gradeId"
              name="gradeId"
              value={form.gradeId}
              onChange={page.handleInputChange}
              options={page.grades}
              placeholder="Pilih Kelas"
              hasError={Boolean(errors.gradeId)}
            />
          </FormField>
        </div>

        <FormField label="Nama Guru" htmlFor="teacher" hint="Diisi otomatis dari akun yang sedang login.">
          <input id="teacher" className="input" value={page.teacherName} readOnly />
        </FormField>

        <fieldset className="quiz-form__modes">
          <legend className="form-field__label">
            Mode Permainan<span className="form-field__required">*</span>
          </legend>
          <div className="quiz-form__mode-grid">
            {page.gameModes.map((mode) => (
              <GameModeOption
                key={mode.id}
                mode={mode}
                isSelected={form.modeId === mode.id}
                hasError={Boolean(errors.modeId)}
                onSelect={page.selectMode}
              />
            ))}
          </div>
          {errors.modeId && (
            <p className="form-field__error">
              <Icon name="alert" size={14} strokeWidth={2} />
              {errors.modeId}
            </p>
          )}
          {page.affectedQuestionCount > 0 && (
            <p className="quiz-form__notice" role="status">
              <Icon name="alert" size={18} />
              <span>
                Mode ini hanya memakai jawaban A dan B. Kunci jawaban pada{' '}
                <strong>{page.affectedQuestionCount} soal</strong> (C/D) akan dikosongkan dan perlu kamu pilih ulang.
              </span>
            </p>
          )}
        </fieldset>
      </section>

      <ActionBar
        info={
          page.isEditMode
            ? 'Perubahan baru tersimpan setelah kamu menekan Simpan.'
            : 'Langkah 1 dari 2 · Informasi quiz set'
        }
      >
        <Button variant="secondary" size="lg" onClick={page.handleCancel} disabled={page.isSaving}>
          Batal
        </Button>
        <Button type="submit" size="lg" iconRight={page.isEditMode ? undefined : 'chevronRight'} isLoading={page.isSaving}>
          {page.isSaving ? (page.isEditMode ? 'Menyimpan…' : 'Membuat quiz set…') : page.isEditMode ? 'Simpan Perubahan' : 'Tambah Soal'}
        </Button>
      </ActionBar>
    </form>
  )
}
