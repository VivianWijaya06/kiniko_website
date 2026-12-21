export const CLASSROOM_DEVICE = {
  id: 'maxhub-kelas',
  name: 'KINIKO di MAXHUB',
  brand: 'MAXHUB',
  type: 'Smart TV',
  location: 'Layar Kelas',
  isConnected: true,
}

const SIMULATED_DELAY_MS = 1100

export function getClassroomDevice() {
  return CLASSROOM_DEVICE
}

export function sendQuizSetToDevice(quizSet) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (!CLASSROOM_DEVICE.isConnected) {
        reject(new Error('Layar kelas tidak terhubung.'))
        return
      }
      if (quizSet.questions.length === 0) {
        reject(new Error('Quiz set belum memiliki soal.'))
        return
      }
      resolve({ deviceId: CLASSROOM_DEVICE.id, sentAt: new Date().toISOString() })
    }, SIMULATED_DELAY_MS)
  })
}
