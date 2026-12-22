import { getAdminClient } from '../config/supabase.js'
import { listTeacherProfiles } from '../repositories/profile.repository.js'
import { checkSupabase } from '../utils/supabase-error.js'
import { httpError } from '../utils/http-error.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function listTeachers() {
    const rows = await listTeacherProfiles()

    return (rows ?? []).map((profile) => ({
        id: profile.id,
        name: profile.name,
        shortName: profile.short_name ?? profile.name,
    }))
}

export async function createTeacher(
    input: {
        name?: unknown
        shortName?: unknown
        username?: unknown
        email?: unknown
        password?: unknown
    }
) {
    const name = typeof input.name === 'string' ? input.name.trim() : ''
    const shortName = typeof input.shortName === 'string' ? input.shortName.trim() : ''
    const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : ''
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
    const password = typeof input.password === 'string' ? input.password : ''

    if (!name || !username || !email || !password) {
        throw httpError(400, 'Name, username, email, and password are required.')
    }

    if (!emailPattern.test(email)) {
        throw httpError(400, 'Enter a valid email address.')
    }

    if (/\s/.test(username)) {
        throw httpError(400, 'Username cannot contain spaces.')
    }

    if (password.length < 8) {
        throw httpError(400, 'Password must be at least 8 characters.')
    }

    const existingProfile = checkSupabase(
        await getAdminClient()
            .from('profiles')
            .select('id')
            .eq('username', username)
            .maybeSingle()
    )

    if (existingProfile) {
        throw httpError(409, 'That username is already in use.')
    }

    const { data, error } = await getAdminClient().auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
            username,
            name,
            short_name: shortName || name,
        },
    })

    if (error) {
        if (error.code === 'user_already_exists') {
            throw httpError(409, 'An account already uses that email address.')
        }

        throw error
    }

    if (!data.user) {
        throw new Error('Supabase did not return the created teacher account.')
    }

    return {
        id: data.user.id,
        username,
        email: data.user.email,
        name,
        shortName: shortName || name,
        role: 'teacher',
    }
}
