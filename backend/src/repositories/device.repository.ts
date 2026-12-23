import { getAdminClient } from '../config/supabase.js'
import { checkSupabase } from '../utils/supabase-error.js'

export async function updateDeviceHeartbeat(deviceId: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('devices')
            .update({ last_seen_at: new Date().toISOString() })
            .eq('id', deviceId)
    )
}