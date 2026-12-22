import { getAdminClient, getAuthClient } from '../config/supabase.js'
import { httpError } from '../utils/http-error.js'
import { findProfileByUsername, findProfileById } from '../repositories/profile.repository.js'
import type { AuthenticatedTeacher, AuthenticatedProfile } from '../types/index.js'
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function login(usernameInput: unknown, passwordInput: unknown) {
    const username = typeof usernameInput === 'string'
        ? usernameInput.trim().toLowerCase()
        : ''

    const password = typeof passwordInput === 'string'
        ? passwordInput
        : ''

    if (!username || !password) {
        throw httpError(400, 'Username and password are required.')
    }

    const profile = await findProfileByUsername(username)

    if (!profile) {
        throw httpError(401, 'Invalid username or password.')
    }

    const { data: authUserData, error: authUserError } =
        await getAdminClient().auth.admin.getUserById(profile.id)

    if (authUserError) throw authUserError

    const email = authUserData.user?.email

    if (!email) {
        throw httpError(401, 'Invalid username or password.')
    }

    const { data, error } = await getAuthClient().auth.signInWithPassword({
        email,
        password,
    })

    if (error || !data.session) {
        throw httpError(401, 'Invalid username or password.')
    }

    return {
        session: {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
        },
        user: {
            id: profile.id,
            username: profile.username,
            email,
            name: profile.name,
            shortName: profile.short_name ?? profile.name,
            role: profile.role,
        },
    }
}

export async function getMe(
    teacher: AuthenticatedTeacher,
    profileRole: AuthenticatedProfile['role']
) {
    const profile = await findProfileById(teacher.id)

    return {
        id: teacher.id,
        username: profile?.username ?? teacher.email ?? '',
        email: teacher.email ?? '',
        name: profile?.name ?? teacher.user_metadata?.name ?? teacher.email ?? 'Guru',
        shortName: profile?.short_name ?? teacher.user_metadata?.short_name ?? 'Guru',
        role: profileRole,
    }
}

function getAllowedOrigins(): string[] {
    return (process.env.CORS_ORIGINS ?? '')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
}

function getPasswordRecoveryRedirect(origin: string | undefined): string {
    if (!origin || !getAllowedOrigins().includes(origin)) {
        throw httpError(
            400,
            'Password recovery is not available from this website.',
        )
    }

    return new URL('/reset-password', origin).toString()
}

export async function requestPasswordRecovery(
    identifierInput: unknown,
    origin: string | undefined,
) {
    const identifier = typeof identifierInput === 'string'
        ? identifierInput.trim()
        : ''

    if (!identifier) {
        throw httpError(400, 'Username or email is required.')
    }

    const redirectTo = getPasswordRecoveryRedirect(origin)

    let email: string | undefined

    if (emailPattern.test(identifier)) {
        email = identifier.toLowerCase()
    } else {
        const profile = await findProfileByUsername(identifier.toLowerCase())

        if (!profile) {
            return {
                message: 'If an account exists, a password recovery link will be sent to its email.',
            }
        }

        const { data, error } = await getAdminClient()
            .auth.admin.getUserById(profile.id)

        if (error) throw error

        email = data.user?.email
    }

    if (!email) {
        return {
            message: 'If an account exists, a password recovery link will be sent to its email.',
        }
    }

    const { error } = await getAuthClient().auth.resetPasswordForEmail(
        email,
        { redirectTo },
    )

    if (error) {
        if (
            Number(error.status) === 429 ||
            error.code === 'over_email_send_rate_limit'
        ) {
            throw httpError(
                429,
                'Too many recovery emails were requested. Please try again later.',
            )
        }

        throw error
    }

    return {
        message: 'If an account exists, a password recovery link will be sent to its email.',
    }
}