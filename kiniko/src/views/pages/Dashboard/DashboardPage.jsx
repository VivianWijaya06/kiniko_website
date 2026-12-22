import { Link } from 'react-router'
import { QuizSetCard } from '../../components/QuizSetCard/QuizSetCard'
import { QuizSetActionModals } from '../../components/QuizSetActionModals/QuizSetActionModals'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { DashboardHero } from './DashboardHero'
import { DashboardStats } from './DashboardStats'
import { useDashboardController } from '../../../controllers/useDashboardController'
import './DashboardPage.css'

export function DashboardPage() {
  const dashboard = useDashboardController()
  const { actions, stats, user } = dashboard

  return (
    <>
      <DashboardHero
        date={dashboard.today}
        greeting={dashboard.greeting}
        name={user.shortName}
        subtitle="Siapkan kuis seru dan kirim langsung ke layar kelas. Ini ringkasan aktivitas pembelajaranmu hari ini."
        actions={
          <>
            <Button icon="plus" size="lg" onClick={dashboard.createQuizSet}>
              Buat Quiz Set
            </Button>
            <Link to="/quiz-set" className="btn btn--secondary btn--lg">
              <Icon name="layers" size={18} />
              <span className="btn__label">Kelola Quiz Set</span>
            </Link>
          </>
        }
      />

      <DashboardStats
        items={[
          {
            icon: 'layers',
            label: 'Quiz Set',
            value: stats.quizSetCount,
            caption: `${stats.ownQuizSetCount} dibuat oleh kamu`,
          },
          {
            icon: 'question',
            label: 'Total Soal',
            value: stats.questionCount,
            caption: 'Tersebar di semua quiz set',
          },
          {
            icon: 'tv',
            label: 'Layar Kelas',
            value: actions.device.count,
            unit: 'layar',
            status: actions.device.isConnected,
            caption: actions.device.brand,
          },
        ]}
      />

      <section className="dashboard__recent" aria-labelledby="recent-title">
        <div className="dashboard__section-head">
          <h2 id="recent-title">Quiz Set Terbaru</h2>
          <Link to="/quiz-set" className="dashboard__see-all">
            Lihat Semua <Icon name="chevronRight" size={18} />
          </Link>
        </div>

        {dashboard.hasQuizSets ? (
          <div className="dashboard__list">
            {dashboard.recentQuizSets.map((quizSet) => (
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
        ) : (
          <EmptyState
            title="Belum ada quiz set"
            description="Buat quiz set pertamamu dan kirim ke layar kelas dalam hitungan menit."
            action={
              <Button icon="plus" onClick={dashboard.createQuizSet}>
                Buat Quiz Set
              </Button>
            }
          />
        )}
      </section>

      <QuizSetActionModals actions={actions} />
    </>
  )
}
