import { getAdminClient } from '../config/supabase.js'
import { checkSupabase } from '../utils/supabase-error.js'

export async function loadLastSentTimes(quizSetIds: string[]) {
    if (quizSetIds.length === 0) return new Map()

    const admin = getAdminClient()

    const rows = checkSupabase(
        await admin
            .from('quiz_set_last_delivery')
            .select('quiz_set_id, last_sent_at')
            .in('quiz_set_id', quizSetIds)
    )

    return new Map(
        (rows ?? []).map((delivery) => [
            delivery.quiz_set_id,
            delivery.last_sent_at,
        ])
    )
}

export async function enqueueQuizSet(
    teacherId: string,
    batchId: string,
    quizSetId: string,
    activeSince: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin.rpc('enqueue_quiz_set', {
            p_teacher_id: teacherId,
            p_batch_id: batchId,
            p_quiz_set_id: quizSetId,
            p_active_since: activeSince,
        }),
    )
}

export async function listDeliveryBatch(
    batchId: string,
    teacherId: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .select('id, batch_id, device_id, status, error_message, created_at, updated_at, devices(name)')
            .eq('batch_id', batchId)
            .eq('requested_by', teacherId)
            .order('created_at'),
    )
}

export async function findNextDeviceDelivery(
    deviceId: string,
    staleBefore: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .select('id, batch_id, quiz_set_id, status, updated_at')
            .eq('device_id', deviceId)
            .or(`status.eq.queued,and(status.eq.delivering,updated_at.lt.${staleBefore})`)
            .order('created_at')
            .limit(1)
            .maybeSingle(),
    )
}

export async function markDeliveryFailed(
    deliveryId: string,
    message: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .update({
                status: 'failed',
                error_message: message,
            })
            .eq('id', deliveryId),
    )
}

export async function markDeliveryDelivering(deliveryId: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .update({
                status: 'delivering',
                updated_at: new Date().toISOString(),
            })
            .eq('id', deliveryId),
    )
}

export async function acknowledgeDelivery(
    deliveryId: string,
    deviceId: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .update({
                status: 'delivered',
                error_message: null,
                updated_at: new Date().toISOString(),
            })
            .eq('id', deliveryId)
            .eq('device_id', deviceId)
            .eq('status', 'delivering')
            .select('id, status')
            .maybeSingle(),
    )
}

export async function failDelivery(
    deliveryId: string,
    deviceId: string,
    message: string,
) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('quiz_deliveries')
            .update({
                status: 'failed',
                error_message: message,
                updated_at: new Date().toISOString(),
            })
            .eq('id', deliveryId)
            .eq('device_id', deviceId)
            .eq('status', 'delivering')
            .select('id, status')
            .maybeSingle(),
    )
}