import { randomUUID } from 'node:crypto'
import { getAdminClient } from '../config/supabase.js'
import { enqueueQuizSet, listDeliveryBatch, findNextDeviceDelivery, markDeliveryFailed, markDeliveryDelivering, acknowledgeDelivery, failDelivery, loadLastSentTimes } from '../repositories/delivery.repository.js'
import { updateDeviceHeartbeat } from '../repositories/device.repository.js'
import { listQuestionsByQuizSet } from '../repositories/question.repository.js'
import { findTeacherProfiles } from '../repositories/profile.repository.js'
import { findQuizSet } from '../repositories/quiz-set.repository.js'
import {
    serializeQuestion,
    serializeQuizSet,
    validateQuestions,
} from './quiz-set.service.js'
import { httpError } from '../utils/http-error.js'

const onlineWindowSeconds = Number(
    process.env.DEVICE_ONLINE_WINDOW_SECONDS ?? 120
)

export async function sendQuizSet(
    quizSetId: string,
    teacherId: string,
) {
    const row = await findQuizSet(quizSetId)

    const questionRows = await listQuestionsByQuizSet(row.id)
    const questions = (questionRows ?? []).map(serializeQuestion)

    if (questions.length === 0) {
        throw httpError(400, 'Add at least one question before sending this quiz set.')
    }

    validateQuestions(questions, row.mode_id)

    const activeSince = new Date(
        Date.now() - onlineWindowSeconds * 1000
    ).toISOString()

    const batchId = randomUUID()

    const deliveries = await enqueueQuizSet(
        teacherId,
        batchId,
        row.id,
        activeSince,
    )

    if (deliveries.length === 0) {
        throw httpError(409, 'No MAXHUB devices are currently connected.')
    }

    return {
        batchId,
        sentAt: deliveries[0].queued_at,
        deliveries: deliveries.map((delivery: any) => ({
            id: delivery.delivery_id,
            batchId: delivery.batch_id,
            deviceId: delivery.device_id,
            status: delivery.status,
            createdAt: delivery.created_at,
            deviceName: delivery.device_name,
        })),
    }
}

export async function getDeliveryBatch(
    batchId: string,
    teacherId: string,
) {
    const deliveries = (await listDeliveryBatch(batchId, teacherId)) ?? []

    if (deliveries.length === 0) {
        throw httpError(404, 'Delivery batch not found.')
    }

    return deliveries.map((delivery: any) => ({
        id: delivery.id,
        batchId: delivery.batch_id,
        deviceId: delivery.device_id,
        deviceName: delivery.devices?.[0]?.name ?? 'MAXHUB',
        status: delivery.status,
        errorMessage: delivery.error_message,
        createdAt: delivery.created_at,
        updatedAt: delivery.updated_at,
    }))
}

export async function getNextDeviceDelivery(deviceId: string) {
    await updateDeviceHeartbeat(deviceId)

    const staleBefore = new Date(Date.now() - 60 * 1000).toISOString()
    const row = await findNextDeviceDelivery(deviceId, staleBefore)

    if (!row) return { delivery: null }

    const quizSet = await findQuizSetForDelivery(row.quiz_set_id)

    if (!quizSet) {
        await markDeliveryFailed(
            row.id,
            'The quiz set no longer exists.',
        )
        return { delivery: null }
    }

    const [profiles, questions, lastSentTimes] = await Promise.all([
        findTeacherProfiles([quizSet.user_id]),
        listQuestionsByQuizSet(quizSet.id),
        loadLastSentTimes([quizSet.id]),
    ])

    await markDeliveryDelivering(row.id)

    return {
        delivery: {
            id: row.id,
            batchId: row.batch_id,
        },
        quizSet: serializeQuizSet(
            quizSet,
            profiles?.[0] ?? null,
            questions ?? [],
            lastSentTimes.get(quizSet.id) ?? null,
        ),
    }
}

async function findQuizSetForDelivery(quizSetId: string) {
    const { data, error } = await getAdminClient()
        .from('quiz_sets')
        .select('*')
        .eq('id', quizSetId)
        .maybeSingle()

    if (error) throw error
    return data
}

export async function recordDeliveryAcknowledgement(
    deliveryId: string,
    deviceId: string,
) {
    const delivery = await acknowledgeDelivery(deliveryId, deviceId)

    if (!delivery) {
        throw httpError(404, 'Active delivery not found for this device.')
    }

    return delivery
}

export async function recordDeliveryFailure(
    deliveryId: string,
    deviceId: string,
    messageInput: unknown,
) {
    const message = typeof messageInput === 'string'
        ? messageInput.slice(0, 500)
        : 'The app could not load the quiz set.'

    const delivery = await failDelivery(deliveryId, deviceId, message)

    if (!delivery) {
        throw httpError(404, 'Active delivery not found for this device.')
    }

    return delivery
}