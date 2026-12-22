export const MAX_QUESTIONS_PER_SET = 15

export const OPTION_LABELS = ['A', 'B', 'C', 'D']

export const SUBJECTS = [
  { id: 'matematika', label: 'Matematika', tone: 'sky', icon: 'math' },
  { id: 'ipa', label: 'IPA', tone: 'mint', icon: 'leaf' },
  { id: 'ips', label: 'IPS', tone: 'peach', icon: 'globe' },
  { id: 'bahasa-indonesia', label: 'Bahasa Indonesia', tone: 'indigo', icon: 'book' },
  { id: 'bahasa-inggris', label: 'Bahasa Inggris', tone: 'rose', icon: 'chat' },
]

export const GRADES = [
  { id: 'kelas-1', label: 'Kelas I', short: 'I' },
  { id: 'kelas-2', label: 'Kelas II', short: 'II' },
  { id: 'kelas-3', label: 'Kelas III', short: 'III' },
  { id: 'kelas-4', label: 'Kelas IV', short: 'IV' },
  { id: 'kelas-5', label: 'Kelas V', short: 'V' },
  { id: 'kelas-6', label: 'Kelas VI', short: 'VI' },
]

/** Kelas yang bisa dipilih saat membuat / mengubah quiz set. */
export const ACTIVE_GRADE_IDS = ['kelas-3', 'kelas-4']
export const GRADE_OPTIONS = GRADES.filter((grade) => ACTIVE_GRADE_IDS.includes(grade.id))

export const GAME_MODES = [
  {
    id: 'bubble-grab',
    label: 'Bubble Grab',
    description: 'Siswa menggenggam bubble berisi jawaban yang benar',
    optionCount: 4,
    icon: 'bubbles',
  },
  {
    id: 'move-jump',
    label: 'Move & Jump',
    description: 'Siswa bergeser ke kiri & kanan, lalu lompat untuk pilih',
    optionCount: 2,
    icon: 'jump',
  },
]

const FALLBACK_SUBJECT = { id: '', label: '-', tone: 'sky', icon: 'book' }
const FALLBACK_GRADE = { id: '', label: '-', short: '-' }
const FALLBACK_MODE = GAME_MODES[0]

export function getSubject(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId) ?? FALLBACK_SUBJECT
}

export function getGrade(gradeId) {
  return GRADES.find((grade) => grade.id === gradeId) ?? FALLBACK_GRADE
}

export function getGameMode(modeId) {
  return GAME_MODES.find((mode) => mode.id === modeId) ?? FALLBACK_MODE
}

export function getOptionCount(modeId) {
  return getGameMode(modeId).optionCount
}
