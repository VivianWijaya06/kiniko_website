import type {
    AuthenticatedTeacher,
    AuthenticatedProfile,
    AuthenticatedDevice
} from './index.js'

declare global {
    namespace Express {
        interface Request {
            teacher: AuthenticatedTeacher
            profile: AuthenticatedProfile
            device: AuthenticatedDevice
        }
    }
}

export {}