import { useContext } from 'react'
import { QuizSetContext } from '../context/QuizSetContext'

export function useQuizSets() {
  const context = useContext(QuizSetContext)
  if (!context) {
    throw new Error('useQuizSets harus dipakai di dalam <QuizSetProvider>.')
  }
  return context
}
