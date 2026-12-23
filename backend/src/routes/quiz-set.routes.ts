import { Router } from 'express'
import { listQuizSetsController, getQuizSetController, createQuizSetController, updateQuizSetController, replaceQuizSetQuestionsController, deleteQuizSetController } from '../controllers/quiz-set.controller.js'
import { requireKinikoRole } from '../middleware/auth.middleware.js'

const router = Router()

router.use(requireKinikoRole)

router.get('/', listQuizSetsController)
router.post('/', createQuizSetController)
router.get('/:quizSetId', getQuizSetController)
router.patch('/:quizSetId', updateQuizSetController)
router.put('/:quizSetId/questions', replaceQuizSetQuestionsController)
router.delete('/:quizSetId', deleteQuizSetController)

export default router