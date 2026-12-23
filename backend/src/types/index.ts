export type AuthenticatedTeacher = {
    id: string
    email?: string
    user_metadata?: {
        name?: string
        short_name?: string
        username?: string
    }
}

export type AuthenticatedProfile = {
    id: string
    username: string
    role: 'admin' | 'teacher'
    name: string
    short_name: string
}

export type AuthenticatedDevice = {
    id: string
    name: string
}