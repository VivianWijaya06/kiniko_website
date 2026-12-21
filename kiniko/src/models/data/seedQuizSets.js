function question(id, text, answers, correctIndex) {
  return {
    id,
    text,
    image: null,
    options: answers.map((answer, index) => ({
      label: ['A', 'B', 'C', 'D'][index],
      text: String(answer),
      image: null,
    })),
    correctIndex,
  }
}

const matematikaDasar = [
  ['Berapakah hasil dari 2 + 2?', [4, 6, 10, 12], 0],
  ['Berapakah hasil dari 2 + 3?', [5, 6, 10, 12], 0],
  ['Berapakah hasil dari 7 + 8?', [14, 15, 16, 17], 1],
  ['Berapakah hasil dari 12 − 5?', [6, 7, 8, 9], 1],
  ['Berapakah hasil dari 3 × 4?', [7, 10, 12, 14], 2],
  ['Berapakah hasil dari 20 : 4?', [4, 5, 6, 8], 1],
  ['Berapakah hasil dari 9 + 6?', [13, 14, 15, 16], 2],
  ['Berapakah hasil dari 25 − 10?', [10, 15, 20, 35], 1],
  ['Berapakah hasil dari 5 × 5?', [10, 20, 25, 30], 2],
  ['Bilangan setelah 99 adalah …', [98, 100, 101, 110], 1],
  ['Berapakah hasil dari 6 × 3?', [9, 12, 15, 18], 3],
  ['Berapakah hasil dari 18 : 3?', [5, 6, 7, 9], 1],
  ['Nilai tempat angka 4 pada bilangan 47 adalah …', ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan'], 1],
  ['Berapakah hasil dari 100 − 45?', [45, 50, 55, 65], 2],
  ['Bangun datar yang memiliki 3 sisi adalah …', ['Persegi', 'Segitiga', 'Lingkaran', 'Persegi panjang'], 1],
]

const ipaSeru = [
  ['Hewan yang hidup di air adalah …', ['Ikan', 'Kucing'], 0],
  ['Tumbuhan membutuhkan … untuk tumbuh.', ['Sinar matahari', 'Plastik'], 0],
  ['Matahari terbit dari arah …', ['Barat', 'Timur'], 1],
  ['Air yang dipanaskan akan berubah menjadi …', ['Es batu', 'Uap air'], 1],
  ['Hewan pemakan tumbuhan disebut …', ['Herbivora', 'Karnivora'], 0],
  ['Bagian tumbuhan yang menyerap air dari tanah adalah …', ['Daun', 'Akar'], 1],
  ['Benda yang dapat ditarik magnet adalah …', ['Paku besi', 'Kertas'], 0],
  ['Kupu-kupu berasal dari …', ['Ulat', 'Cacing'], 0],
]

const ipaAsik = [
  ['Planet yang kita tempati adalah …', ['Mars', 'Bumi'], 1],
  ['Gaya yang membuat benda jatuh ke bawah adalah gaya …', ['Gravitasi', 'Magnet'], 0],
  ['Sumber energi utama di Bumi adalah …', ['Matahari', 'Bulan'], 0],
  ['Bunyi dapat merambat melalui …', ['Udara', 'Ruang hampa'], 0],
  ['Alat pernapasan ikan adalah …', ['Paru-paru', 'Insang'], 1],
]

function toQuestions(prefix, rows) {
  return rows.map(([text, answers, correctIndex], index) =>
    question(`${prefix}-${index + 1}`, text, answers, correctIndex),
  )
}

export const SEED_QUIZ_SETS = [
  {
    id: 'qs-matematika-dasar',
    title: 'Matematika dasar',
    subjectId: 'matematika',
    gradeId: 'kelas-3',
    modeId: 'bubble-grab',
    teacherId: 'guru-rina',
    createdAt: '2026-11-02T08:00:00.000Z',
    updatedAt: '2026-11-10T09:30:00.000Z',
    lastSentAt: null,
    questions: toQuestions('mtk-dasar', matematikaDasar),
  },
  {
    id: 'qs-ipa-seru',
    title: 'IPA Seru',
    subjectId: 'ipa',
    gradeId: 'kelas-3',
    modeId: 'move-jump',
    teacherId: 'guru-agus',
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-08T10:00:00.000Z',
    lastSentAt: null,
    questions: toQuestions('ipa-seru', ipaSeru),
  },
  {
    id: 'qs-ipa-asik',
    title: 'IPA Asik',
    subjectId: 'ipa',
    gradeId: 'kelas-4',
    modeId: 'move-jump',
    teacherId: 'guru-agus',
    createdAt: '2026-10-30T08:00:00.000Z',
    updatedAt: '2026-11-07T11:15:00.000Z',
    lastSentAt: null,
    questions: toQuestions('ipa-asik', ipaAsik),
  },
  {
    id: 'qs-matematika-lanjut',
    title: 'Matematika Lanjut',
    subjectId: 'matematika',
    gradeId: 'kelas-4',
    modeId: 'bubble-grab',
    teacherId: 'guru-rina',
    createdAt: '2026-11-06T07:45:00.000Z',
    updatedAt: '2026-11-06T07:45:00.000Z',
    lastSentAt: null,
    questions: [],
  },
]
