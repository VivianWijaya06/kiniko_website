import { OPTION_LABELS } from './referenceModel'
import { createId } from '../utils/id'

function createEmptyOption(label) {
  return { label, text: '', image: null }
}

export function createEmptyQuestion() {
  return {
    id: createId('soal'),
    text: '',
    image: null,
    options: OPTION_LABELS.map(createEmptyOption),
    correctIndex: null,
    timeDuration: 60,
  }
}

export function normalizeQuestion(question) {
  return {
    ...question,
    options: OPTION_LABELS.map((label, index) => ({
      ...createEmptyOption(label),
      ...question.options?.[index],
      label,
    })),
  }
}

export function getActiveOptions(question, optionCount) {
  return question.options.slice(0, optionCount)
}

export function hasValidAnswerKey(question, optionCount) {
  return Number.isInteger(question.correctIndex) && question.correctIndex < optionCount
}

export function validateQuestion(question, optionCount) {
  const errors = {}
  if (!question.text.trim()) {
    errors.text = 'Pertanyaan wajib diisi.'
  }

  const optionErrors = {}
  getActiveOptions(question, optionCount).forEach((option, index) => {
    if (!option.text.trim() && !option.image) {
      optionErrors[index] = 'Isi teks atau pilih gambar.'
    }
  })
  if (Object.keys(optionErrors).length > 0) {
    errors.options = optionErrors
  }

  if (!hasValidAnswerKey(question, optionCount)) {
    errors.correctIndex = 'Pilih satu jawaban yang benar.'
  }
  return errors
}

export function validateQuestions(questions, optionCount) {
  return questions.reduce((result, question) => {
    const errors = validateQuestion(question, optionCount)
    if (Object.keys(errors).length > 0) {
      result[question.id] = errors
    }
    return result
  }, {})
}

export function prepareQuestionForSave(question, optionCount) {
  return {
    ...question,
    text: question.text.trim(),
    options: question.options.map((option, index) =>
      index < optionCount ? { ...option, text: option.text.trim() } : createEmptyOption(option.label),
    ),
  }
}
