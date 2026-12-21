import { api } from '../services/api'

export function getConnectedDevices() {
  return api.getDevices()
}

export function sendQuizSetToDevices(quizSet) {
  return api.sendQuizSet(quizSet.id)
}

export function getDeliveryBatch(batchId) {
  return api.getDeliveryBatch(batchId)
}
