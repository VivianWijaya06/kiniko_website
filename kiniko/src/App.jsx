import { BrowserRouter } from 'react-router'
import { AuthProvider } from './controllers/providers/AuthProvider'
import { QuizSetProvider } from './controllers/providers/QuizSetProvider'
import { ToastProvider } from './controllers/providers/ToastProvider'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <QuizSetProvider>
            <AppRoutes />
          </QuizSetProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
