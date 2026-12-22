import { getAdminClient } from '../config/supabase.js'
import { checkSupabase } from '../utils/supabase-error.js'

export async function findProfileByUsername(username: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('profiles')
            .select('id, username, name, short_name, role')
            .eq('username', username)
            .maybeSingle()
    )
}

export async function findProfileById(userId: string) {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('profiles')
            .select('id, username, name, short_name, role')
            .eq('id', userId)
            .maybeSingle()
    )
}

export async function findTeacherProfiles(userIds: string[]) {
    if (userIds.length === 0) return []

    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('profiles')
            .select('id, name, short_name')
            .in('id', userIds)
    )
}

export async function listTeacherProfiles() {
    const admin = getAdminClient()

    return checkSupabase(
        await admin
            .from('profiles')
            .select('id, username, name, short_name, role')
            .order('name', { ascending: true })
    )
}