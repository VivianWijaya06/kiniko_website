import { PageHeader } from '../../components/PageHeader/PageHeader'
import { SearchInput } from '../../components/SearchInput/SearchInput'
import { FilterSelect } from '../../components/FilterSelect/FilterSelect'
import { QuizSetCard } from '../../components/QuizSetCard/QuizSetCard'
import { QuizSetActionModals } from '../../components/QuizSetActionModals/QuizSetActionModals'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'
import { useQuizSetListController } from '../../../controllers/useQuizSetListController'
import './QuizSetListPage.css'

export function QuizSetListPage() {
  const list = useQuizSetListController()
  const { actions } = list

  return (
    <>
      <PageHeader
        eyebrow="Koleksi Quiz"
        title="Quiz Set"
        description="Kelola semua quiz set dan kirim ke layar kelas."
        icon="layers"
        actions={
          <Button icon="plus" size="lg" onClick={list.createQuizSet}>
            Buat Quiz Set
          </Button>
        }
      />

      <div className="quiz-list__toolbar">
        <SearchInput value={list.query} onChange={list.setQuery} placeholder="Cari quiz set…" label="Cari quiz set" />
        <FilterSelect
          placeholder="Filter Mata Pelajaran"
          icon="book"
          value={list.subjectId}
          options={list.subjectOptions}
          onChange={list.setSubjectId}
        />
        <FilterSelect
          placeholder="Filter Guru"
          icon="user"
          value={list.teacherId}
          options={list.teacherOptions}
          onChange={list.setTeacherId}
        />
      </div>

      <div className="quiz-list__summary">
        <p>
          Menampilkan <strong>{list.results.length}</strong> dari {list.totalCount} quiz set
        </p>
        {list.hasActiveFilters && (
          <button type="button" className="quiz-list__reset" onClick={list.resetFilters}>
            Hapus filter
          </button>
        )}
      </div>

      {list.results.length > 0 ? (
        <div className="quiz-list__items">
          {list.results.map((quizSet) => (
            <QuizSetCard
              key={quizSet.id}
              quizSet={quizSet}
              onView={actions.viewQuestions}
              isPreparingSend={actions.send.preparingId === quizSet.id}
              onSend={actions.send.open}
              onEditInfo={actions.editInfo}
              onEditQuestions={actions.editQuestions}
              onDelete={actions.remove.request}
            />
          ))}
        </div>
      ) : list.hasActiveFilters ? (
        <EmptyState
          icon="search"
          title="Quiz set tidak ditemukan"
          description="Coba kata kunci lain atau hapus filter yang sedang aktif."
          action={
            <Button variant="secondary" onClick={list.resetFilters}>
              Hapus filter
            </Button>
          }
        />
      ) : (
        <EmptyState
          title="Belum ada quiz set"
          description="Buat quiz set pertamamu, lalu tambahkan soal untuk dimainkan di kelas."
          action={
            <Button icon="plus" onClick={list.createQuizSet}>
              Buat Quiz Set
            </Button>
          }
        />
      )}

      <QuizSetActionModals actions={actions} />
    </>
  )
}
