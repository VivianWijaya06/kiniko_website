import { Navigate, Route, Routes } from 'react-router'
import { AdminRoute, GuestRoute, ProtectedRoute } from './ProtectedRoute'
import { MainLayout } from '../views/layouts/MainLayout/MainLayout'
import { LoginPage } from '../views/pages/Login/LoginPage'
import { ForgotPasswordPage } from '../views/pages/ForgotPassword/ForgotPasswordPage'
import { ResetPasswordPage } from '../views/pages/ResetPassword/ResetPasswordPage'
import { TeacherFormPage } from '../views/pages/TeacherAccounts/TeacherFormPage'
import { DashboardPage } from '../views/pages/Dashboard/DashboardPage'
import { QuizSetListPage } from '../views/pages/QuizSetList/QuizSetListPage'
import { QuizSetFormPage } from '../views/pages/QuizSetForm/QuizSetFormPage'
import { QuizSetDetailPage } from '../views/pages/QuizSetDetail/QuizSetDetailPage'
import { QuestionEditorPage } from '../views/pages/QuestionEditor/QuestionEditorPage'
import { NotFoundPage } from '../views/pages/NotFound/NotFoundPage'
import { EDITOR_MODE } from '../controllers/useQuestionEditorController'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/lupa-password" element={<ForgotPasswordPage />} />
      </Route>
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="quiz-set">
            <Route index element={<QuizSetListPage />} />
            <Route path="baru" element={<QuizSetFormPage />} />
            <Route path=":quizSetId" element={<QuizSetDetailPage />} />
            <Route path=":quizSetId/ubah" element={<QuizSetFormPage />} />
            <Route path=":quizSetId/soal/tambah" element={<QuestionEditorPage mode={EDITOR_MODE.ADD} />} />
            <Route path=":quizSetId/soal/edit" element={<QuestionEditorPage mode={EDITOR_MODE.EDIT} />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="guru/tambah" element={<TeacherFormPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
