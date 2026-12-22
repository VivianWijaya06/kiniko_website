import { getAdminClient } from '../config/supabase.js'
import { updateDeviceHeartbeat } from '../repositories/device.repository.js'
import { checkSupabase } from '../utils/supabase-error.js'

const onlineWindowSeconds = Number(
    process.env.DEVICE_ONLINE_WINDOW_SECONDS ?? 120
)

export async function listConnectedDevices() {
    const activeSince = new Date(
        Date.now() - onlineWindowSeconds * 1000
    ).toISOString()

    const result = await getAdminClient()
        .from('devices')
        .select('*')
        .eq('enabled', true)
        .gte('last_seen_at', activeSince)
        .order('name', { ascending: true })

    const devices = checkSupabase(result)

    return (devices ?? []).map((device) => ({
        ...device,
        isConnected: true,
    }))
}

export async function recordDeviceHeartbeat(deviceId: string) {
    await updateDeviceHeartbeat(deviceId)

    return {
        deviceId,
        isConnected: true,
        serverTime: new Date().toISOString(),
    }
}