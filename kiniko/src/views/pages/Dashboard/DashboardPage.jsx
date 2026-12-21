import { Link } from 'react-router'
import { StatCard } from '../../components/StatCard/StatCard'
import { QuizSetCard } from '../../components/QuizSetCard/QuizSetCard'
import { QuizSetActionModals } from '../../components/QuizSetActionModals/QuizSetActionModals'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { DashboardHero } from './DashboardHero'
import { useDashboardController } from '../../../controllers/useDashboardController'
import './DashboardPage.css'

export function DashboardPage() {
  const dashboard = useDashboardController()
  const { actions, stats, user } = dashboard

  return (
    <>
      <DashboardHero
        date={dashboard.today}
        title="Dashboard"
        greeting={`${dashboard.greeting}, ${user.shortName}! Ini ringkasan aktivitas pembelajaranmu.`}
      />

      <section className="dashboard__stats" aria-label="Ringkasan aktivitas">
        <StatCard
          icon="layers"
          tone="sky"
          value={stats.quizSetCount}
          label="Quiz Set"
          caption={`${stats.ownQuizSetCount} dibuat oleh kamu`}
        />
        <StatCard
          icon="question"
          tone="indigo"
          value={stats.questionCount}
          label="Total Soal"
          caption="Tersebar di semua quiz set"
        />
        <StatCard
          icon="tv"
          tone="mint"
          value={actions.device.type}
          label={actions.device.isConnected ? 'Terhubung' : 'Tidak terhubung'}
          caption={actions.device.name}
          status={actions.device.isConnected}
        />
      </section>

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
