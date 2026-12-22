import 'dotenv/config'
import { createHash, randomUUID } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import { createClient } from '@supabase/supabase-js'

const app = express()
const router = express.Router()
const onlineWindowSeconds = Number(process.env.DEVICE_ONLINE_WINDOW_SECONDS ?? 120)
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const subjectIds = new Set(['matematika', 'ipa', 'ips', 'bahasa-indonesia', 'bahasa-inggris'])
const gradeIds = new Set(['kelas-1', 'kelas-2', 'kelas-3', 'kelas-4', 'kelas-5', 'kelas-6'])
const modeOptionCounts = new Map([
    ['bubble-grab', 4],
    ['move-jump', 2],
])
let adminClient

function getAdminClient() {
    if (adminClient) return adminClient
    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured.')
    }
    adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
    })
    return adminClient
}

function getAuthClient() {
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be configured.')
    }
    return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
}

function httpError(status, message) {
    const error = new Error(message)
    error.status = status
    return error
}

function bearerToken(req) {
    const authorization = req.get('authorization') ?? ''
    return authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
}

function getAllowedOrigins() {
  return (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function getPasswordRecoveryRedirect(req) {
  const origin = req.get('origin')
  if (!origin || !getAllowedOrigins().includes(origin)) {
    throw httpError(400, 'Password recovery is not available from this website.')
  }
  return new URL('/reset-password', origin).toString()
}

async function requireKinikoRole(req, res, next) {
    try {
        const token = bearerToken(req)
        if (!token) throw httpError(401, 'Sign in is required.')
        const { data, error } = await getAdminClient().auth.getUser(token)
        if (error || !data.user) throw httpError(401, 'Your session is invalid or expired.')
        const profile = checkSupabase(
            await getAdminClient()
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle(),
        )
        if (!profile || !['admin', 'teacher'].includes(profile.role)) {
            throw httpError(403, 'This account is not authorized to use the teacher API.')
        }
        req.teacher = data.user
        req.profile = profile
        next()
    } catch (error) {
        next(error)
    }
}

function requireAdmin(req, res, next) {
    if (req.profile?.role !== 'admin') {
        return next(httpError(403, 'Only admins can create teacher accounts.'))
    }
    next()
}

function hashDeviceToken(token) {
    return createHash('sha256').update(token).digest('hex')
}

async function requireDevice(req, res, next) {
    try {
        const token = req.get('x-device-token')
        if (!token) throw httpError(401, 'Device token is required.')
        const { data, error } = await getAdminClient()
            .from('devices')
            .select('id, name, location, brand, enabled')
            .eq('token_hash', hashDeviceToken(token))
            .eq('enabled', true)
            .maybeSingle()
        if (error) throw error
        if (!data) throw httpError(401, 'Device token is invalid or disabled.')
        req.device = data
        next()
    } catch (error) {
        next(error)
    }
}

function checkSupabase(result) {
    if (result.error) throw result.error
    return result.data
}

function validateQuizSetForm(body) {
    const { title, subjectId, gradeId, modeId } = body ?? {}
    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 60) {
        throw httpError(400, 'Quiz set title must be between 3 and 60 characters.')
    }
    if (!subjectIds.has(subjectId)) throw httpError(400, 'Choose a supported subject.')
    if (!gradeIds.has(gradeId)) throw httpError(400, 'Choose a supported grade.')
    if (!modeOptionCounts.has(modeId)) throw httpError(400, 'Choose a supported game mode.')
}

function validateQuestions(questions, modeId) {
    if (!Array.isArray(questions) || questions.length > 15) {
        throw httpError(400, 'A quiz set must contain no more than 15 questions.')
    }
    const optionCount = modeOptionCounts.get(modeId)
    if (!optionCount) throw httpError(400, 'Choose a supported game mode.')
    for (const question of questions) {
        if (!question ||
            typeof question !== 'object' ||
            Array.isArray(question) ||
            typeof question.id !== 'string' ||
            (question.text !== undefined && question.text !== null && typeof question.text !== 'string') ||
            (question.image !== undefined && question.image !== null && typeof question.image !== 'string') ||
            !Array.isArray(question.options) ||
            question.options.length !== optionCount ||
            (question.timeDuration !== undefined &&
                (!Number.isInteger(question.timeDuration) || question.timeDuration < 1))
        ) {
            throw httpError(400, 'Question data is incomplete or invalid.')
        }
        const hasText = typeof question.text === 'string' && Boolean(question.text.trim())
        const hasImage = typeof question.image === 'string' && Boolean(question.image.trim())
        if (!hasText && !hasImage) {
            throw httpError(400, 'Every question needs text or an image.')
        }
        if (
            question.options.slice(0, optionCount).some((option) => {
                if (!option || typeof option !== 'object' || Array.isArray(option)) return true
                if (option.text !== undefined && option.text !== null && typeof option.text !== 'string') return true
                if (option.image !== undefined && option.image !== null && typeof option.image !== 'string') return true
                const hasText = typeof option.text === 'string' && Boolean(option.text.trim())
                const hasImage = typeof option.image === 'string' && Boolean(option.image.trim())
                return !hasText && !hasImage
            })
        ) {
            throw httpError(400, 'Every active answer option needs text or an image.')
        }
        if (!Number.isInteger(question.correctIndex) ||
            question.correctIndex < 0 ||
            question.correctIndex >= optionCount
        ) {
            throw httpError(400, 'Choose a correct answer for every question.')
        }
    }
}

function serializeQuestion(row) {
    return {
        id: row.question_id,
        text: row.description ?? '',
        image: row.image,
        options: row.choices,
        correctIndex: row.correct_index,
        timeDuration: row.time_duration,
    }
}

async function loadTeacherProfiles(ids) {
    if (ids.length === 0) return new Map()
    const rows = checkSupabase(
        await getAdminClient().from('profiles').select('id, name, short_name').in('id', ids),
    )
    return new Map(rows.map((profile) => [profile.id, profile]))
}

async function loadLastSentTimes(quizSetIds) {
    if (quizSetIds.length === 0) return new Map()
    const rows = checkSupabase(
        await getAdminClient()
        .from('quiz_set_last_delivery')
        .select('quiz_set_id, last_sent_at')
        .in('quiz_set_id', quizSetIds),
    )
    return new Map(rows.map((delivery) => [delivery.quiz_set_id, delivery.last_sent_at]))
}

function serializeQuizSet(row, profile, questionRows = [], lastSentAt = null) {
    return {
        id: row.id,
        title: row.title,
        subjectId: row.subject_id,
        gradeId: row.grade_id,
        modeId: row.mode_id,
        teacherId: row.user_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        lastSentAt,
        questions: questionRows.map(serializeQuestion),
        teacherName: profile?.short_name ?? profile?.name ?? 'Guru',
        owner: profile ? { id: profile.id, name: profile.name, shortName: profile.short_name } : null,
    }
}

async function serializeQuizSets(rows) {
    if (rows.length === 0) return []
    const userIds = [...new Set(rows.map((row) => row.user_id))]
    const quizIds = rows.map((row) => row.id)
    const [profiles, questionResult, lastSentTimes] = await Promise.all([
        loadTeacherProfiles(userIds),
        getAdminClient().from('questions').select('*').in('quiz_id', quizIds).order('display_order'),
        loadLastSentTimes(quizIds),
    ])
    const questionRows = checkSupabase(questionResult)
    const questionsByQuizId = new Map()
    for (const question of questionRows) {
        const current = questionsByQuizId.get(question.quiz_id) ?? []
        current.push(question)
        questionsByQuizId.set(question.quiz_id, current)
    }
    return rows.map((row) =>
        serializeQuizSet(
            row,
            profiles.get(row.user_id),
            questionsByQuizId.get(row.id) ?? [],
            lastSentTimes.get(row.id) ?? null,
        ),
    )
}

async function serializeQuizSetWithRelations(row) {
    const [profiles, questionResult, lastSentTimes] = await Promise.all([
        loadTeacherProfiles([row.user_id]),
        getAdminClient().from('questions').select('*').eq('quiz_id', row.id).order('display_order'),
        loadLastSentTimes([row.id]),
    ])
    const questions = checkSupabase(questionResult)
    return serializeQuizSet(row, profiles.get(row.user_id), questions, lastSentTimes.get(row.id) ?? null)
}

async function findQuizSet(quizSetId) {
    const row = checkSupabase(
        await getAdminClient().from('quiz_sets').select('*').eq('id', quizSetId).maybeSingle(),
    )
    if (!row) throw httpError(404, 'Quiz set not found.')
    return row
}

async function findOwnedQuizSet(quizSetId, teacherId) {
    const row = await findQuizSet(quizSetId)
    if (row.user_id !== teacherId) throw httpError(403, 'Only the owner can change this quiz set.')
    return row
}

async function updateDeviceHeartbeat(deviceId) {
    checkSupabase(
        await getAdminClient().from('devices').update({ last_seen_at: new Date().toISOString() }).eq('id', deviceId),
    )
}

app.use(
    cors({
        origin(origin, callback) {
            const allowed = (process.env.CORS_ORIGINS ?? '')
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)
            if (!origin || allowed.includes(origin)) return callback(null, true)
            return callback(httpError(403, 'This origin is not allowed by the API CORS policy.'))
        },
        allowedHeaders: ['Authorization', 'Content-Type', 'X-Device-Token'],
    }),
)
app.use(express.json({ limit: '25mb' }))

router.get('/health', (req, res) => res.json({ status: 'ok' }))

router.post('/auth/password-recovery', async (req, res) => {
  const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : ''
  if (!identifier) throw httpError(400, 'Username or email is required.')

  const redirectTo = getPasswordRecoveryRedirect(req)
  let email = identifier.toLowerCase()
  if (!emailPattern.test(identifier)) {
    const profile = checkSupabase(
      await getAdminClient()
        .from('profiles')
        .select('id')
        .eq('username', identifier.toLowerCase())
        .maybeSingle(),
    )
    if (!profile) {
      return res.json({
        message: 'If an account exists, a password recovery link will be sent to its email.',
      })
    }

    const { data, error } = await getAdminClient().auth.admin.getUserById(profile.id)
    if (error) throw error
    email = data.user?.email
    if (!email) {
      return res.json({
        message: 'If an account exists, a password recovery link will be sent to its email.',
      })
    }
  }

  const { error } = await getAuthClient().auth.resetPasswordForEmail(email, { redirectTo })
  if (error) {
    if (Number(error.status) === 429 || error.code === 'over_email_send_rate_limit') {
      throw httpError(429, 'Too many recovery emails were requested. Please try again later.')
    }
    throw error
  }
  res.json({
    message: 'If an account exists, a password recovery link will be sent to its email.',
  })
})

router.post('/auth/login', async(req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!username || !password) throw httpError(400, 'Username and password are required.')

    const profile = checkSupabase(
        await getAdminClient()
        .from('profiles')
        .select('id, username, name, short_name, role')
        .eq('username', username)
        .maybeSingle(),
    )
    if (!profile) throw httpError(401, 'Invalid username or password.')

    const { data: authUserData, error: authUserError } = await getAdminClient().auth.admin.getUserById(profile.id)
    if (authUserError) throw authUserError
    const email = authUserData.user?.email
    if (!email) throw httpError(401, 'Invalid username or password.')

    const { data, error } = await getAuthClient().auth.signInWithPassword({
        email,
        password,
    })
    if (error || !data.session) throw httpError(401, 'Invalid username or password.')

    res.json({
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
    })
})

router.get('/me', requireKinikoRole, async(req, res) => {
    const profile = checkSupabase(
        await getAdminClient()
        .from('profiles')
        .select('id, username, name, short_name')
        .eq('id', req.teacher.id)
        .maybeSingle(),
    )
    res.json({
        id: req.teacher.id,
        username: profile?.username ?? req.teacher.email ?? '',
        email: req.teacher.email ?? '',
        name: profile?.name ?? req.teacher.user_metadata?.name ?? req.teacher.email ?? 'Guru',
        shortName: profile?.short_name ?? req.teacher.user_metadata?.short_name ?? 'Guru',
        role: req.profile.role,
    })
})

router.post('/teachers', requireKinikoRole, requireAdmin, async(req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const shortName = typeof req.body?.shortName === 'string' ? req.body.shortName.trim() : ''
    const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : ''
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!name || !username || !email || !password) {
        throw httpError(400, 'Name, username, email, and password are required.')
    }
    if (!emailPattern.test(email)) throw httpError(400, 'Enter a valid email address.')
    if (/\s/.test(username)) throw httpError(400, 'Username cannot contain spaces.')
    if (password.length < 8) throw httpError(400, 'Password must be at least 8 characters.')

    const existingProfile = checkSupabase(
        await getAdminClient().from('profiles').select('id').eq('username', username).maybeSingle(),
    )
    if (existingProfile) throw httpError(409, 'That username is already in use.')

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
    if (!data.user) throw new Error('Supabase did not return the created teacher account.')

    res.status(201).json({
        id: data.user.id,
        username,
        email: data.user.email,
        name,
        shortName: shortName || name,
        role: 'teacher',
    })
})

router.get('/teachers', requireKinikoRole, async(req, res) => {
    const rows = checkSupabase(
        await getAdminClient().from('profiles').select('id, name, short_name').order('name'),
    )
    res.json(
        rows.map((profile) => ({
            id: profile.id,
            name: profile.name,
            shortName: profile.short_name ?? profile.name,
        })),
    )
})

router.get('/quiz-sets', requireKinikoRole, async(req, res) => {
    const rows = checkSupabase(await getAdminClient().from('quiz_sets').select('*').order('updated_at', { ascending: false }))
    res.json(await serializeQuizSets(rows))
})

router.post('/quiz-sets', requireKinikoRole, async(req, res) => {
    validateQuizSetForm(req.body)
    const row = checkSupabase(
        await getAdminClient()
        .from('quiz_sets')
        .insert({
            title: req.body.title.trim(),
            subject_id: req.body.subjectId,
            grade_id: req.body.gradeId,
            mode_id: req.body.modeId,
            user_id: req.teacher.id,
        })
        .select('*')
        .single(),
    )
    res.status(201).json(await serializeQuizSetWithRelations(row))
})

router.get('/quiz-sets/:quizSetId', requireKinikoRole, async(req, res) => {
    const row = checkSupabase(
        await getAdminClient().from('quiz_sets').select('*').eq('id', req.params.quizSetId).maybeSingle(),
    )
    if (!row) throw httpError(404, 'Quiz set not found.')
    res.json(await serializeQuizSetWithRelations(row))
})

router.patch('/quiz-sets/:quizSetId', requireKinikoRole, async(req, res) => {
    const existing = await findOwnedQuizSet(req.params.quizSetId, req.teacher.id)
    validateQuizSetForm(req.body)
    checkSupabase(
        await getAdminClient().rpc('update_quiz_set_metadata', {
            p_teacher_id: req.teacher.id,
            p_quiz_set_id: existing.id,
            p_title: req.body.title.trim(),
            p_subject_id: req.body.subjectId,
            p_grade_id: req.body.gradeId,
            p_mode_id: req.body.modeId,
        }),
    )
    const row = checkSupabase(
        await getAdminClient()
        .from('quiz_sets')
        .select('*')
        .eq('id', req.params.quizSetId)
        .single(),
    )
    res.json(await serializeQuizSetWithRelations(row))
})

router.put('/quiz-sets/:quizSetId/questions', requireKinikoRole, async(req, res) => {
    const existing = await findOwnedQuizSet(req.params.quizSetId, req.teacher.id)
    validateQuestions(req.body?.questions, existing.mode_id)
    const questions = req.body.questions.map((question) => ({
        description: question.text?.trim() || null,
        image: question.image?.trim() || null,
        choices: question.options,
        correct_index: question.correctIndex,
        time_duration: question.timeDuration ?? 60,
    }))
    checkSupabase(
        await getAdminClient().rpc('replace_quiz_questions', {
            p_teacher_id: req.teacher.id,
            p_quiz_set_id: existing.id,
            p_questions: questions,
        }),
    )
    const row = checkSupabase(
        await getAdminClient()
        .from('quiz_sets')
        .select('*')
        .eq('id', req.params.quizSetId)
        .single(),
    )
    res.json(await serializeQuizSetWithRelations(row))
})

router.delete('/quiz-sets/:quizSetId', requireKinikoRole, async(req, res) => {
    await findOwnedQuizSet(req.params.quizSetId, req.teacher.id)
    checkSupabase(await getAdminClient().from('quiz_sets').delete().eq('id', req.params.quizSetId))
    res.status(204).end()
})

router.get('/devices', requireKinikoRole, async(req, res) => {
    const activeSince = new Date(Date.now() - onlineWindowSeconds * 1000).toISOString()
    const rows = checkSupabase(
        await getAdminClient()
        .from('devices')
        .select('id, name, location, brand, last_seen_at')
        .eq('enabled', true)
        .gte('last_seen_at', activeSince)
        .order('name'),
    )
    res.json(
        rows.map((device) => ({
            ...device,
            isConnected: true,
        })),
    )
})

router.post('/quiz-sets/:quizSetId/send', requireKinikoRole, async(req, res) => {
    const row = await findQuizSet(req.params.quizSetId)
    const questionRows = checkSupabase(
        await getAdminClient()
        .from('questions')
        .select('*')
        .eq('quiz_id', row.id)
        .order('display_order'),
    )
    const questions = questionRows.map(serializeQuestion)
    if (questions.length === 0) throw httpError(400, 'Add at least one question before sending this quiz set.')
    validateQuestions(questions, row.mode_id)
    const activeSince = new Date(Date.now() - onlineWindowSeconds * 1000).toISOString()
    const batchId = randomUUID()
    const deliveries = checkSupabase(
        await getAdminClient().rpc('enqueue_quiz_set', {
            p_teacher_id: req.teacher.id,
            p_batch_id: batchId,
            p_quiz_set_id: row.id,
            p_active_since: activeSince,
        }),
    )
    if (deliveries.length === 0) throw httpError(409, 'No MAXHUB devices are currently connected.')
    res.status(202).json({
        batchId,
        sentAt: deliveries[0].queued_at,
        deliveries: deliveries.map((delivery) => ({
            id: delivery.delivery_id,
            batchId: delivery.batch_id,
            deviceId: delivery.device_id,
            status: delivery.status,
            createdAt: delivery.created_at,
            deviceName: delivery.device_name,
        })),
    })
})

router.get('/delivery-batches/:batchId', requireKinikoRole, async(req, res) => {
    const deliveries = checkSupabase(
        await getAdminClient()
        .from('quiz_deliveries')
        .select('id, batch_id, device_id, status, error_message, created_at, updated_at, devices(name)')
        .eq('batch_id', req.params.batchId)
        .eq('requested_by', req.teacher.id)
        .order('created_at'),
    )
    if (deliveries.length === 0) throw httpError(404, 'Delivery batch not found.')
    res.json(
        deliveries.map((delivery) => ({
            id: delivery.id,
            batchId: delivery.batch_id,
            deviceId: delivery.device_id,
            deviceName: delivery.devices?.name ?? 'MAXHUB',
            status: delivery.status,
            errorMessage: delivery.error_message,
            createdAt: delivery.created_at,
            updatedAt: delivery.updated_at,
        })),
    )
})

router.post('/device/heartbeat', requireDevice, async(req, res) => {
    await updateDeviceHeartbeat(req.device.id)
    res.json({ deviceId: req.device.id, isConnected: true, serverTime: new Date().toISOString() })
})

router.get('/device/deliveries/next', requireDevice, async(req, res) => {
    await updateDeviceHeartbeat(req.device.id)
    const staleBefore = new Date(Date.now() - 60 * 1000).toISOString()
    const row = checkSupabase(
        await getAdminClient()
        .from('quiz_deliveries')
        .select('id, batch_id, quiz_set_id, status, updated_at')
        .eq('device_id', req.device.id)
        .or(`status.eq.queued,and(status.eq.delivering,updated_at.lt.${staleBefore})`)
        .order('created_at')
        .limit(1)
        .maybeSingle(),
    )
    if (!row) return res.json({ delivery: null })
    const quizSet = checkSupabase(
        await getAdminClient().from('quiz_sets').select('*').eq('id', row.quiz_set_id).maybeSingle(),
    )
    if (!quizSet) {
        checkSupabase(
            await getAdminClient()
            .from('quiz_deliveries')
            .update({ status: 'failed', error_message: 'The quiz set no longer exists.' })
            .eq('id', row.id),
        )
        return res.json({ delivery: null })
    }
    const [profiles, questionResult, lastSentTimes] = await Promise.all([
        loadTeacherProfiles([quizSet.user_id]),
        getAdminClient().from('questions').select('*').eq('quiz_id', quizSet.id).order('display_order'),
        loadLastSentTimes([quizSet.id]),
    ])
    const questionRows = checkSupabase(questionResult)
    checkSupabase(
        await getAdminClient()
        .from('quiz_deliveries')
        .update({ status: 'delivering', updated_at: new Date().toISOString() })
        .eq('id', row.id),
    )
    res.json({
        delivery: { id: row.id, batchId: row.batch_id },
        quizSet: serializeQuizSet(
            quizSet,
            profiles.get(quizSet.user_id),
            questionRows,
            lastSentTimes.get(quizSet.id) ?? null,
        ),
    })
})

router.post('/device/deliveries/:deliveryId/ack', requireDevice, async(req, res) => {
    const result = await getAdminClient()
        .from('quiz_deliveries')
        .update({ status: 'delivered', error_message: null, updated_at: new Date().toISOString() })
        .eq('id', req.params.deliveryId)
        .eq('device_id', req.device.id)
        .eq('status', 'delivering')
        .select('id, status')
        .maybeSingle()
    const delivery = checkSupabase(result)
    if (!delivery) throw httpError(404, 'Active delivery not found for this device.')
    res.json(delivery)
})

router.post('/device/deliveries/:deliveryId/fail', requireDevice, async(req, res) => {
    const message =
        typeof req.body?.message === 'string' ? req.body.message.slice(0, 500) : 'The app could not load the quiz set.'
    const result = await getAdminClient()
        .from('quiz_deliveries')
        .update({ status: 'failed', error_message: message, updated_at: new Date().toISOString() })
        .eq('id', req.params.deliveryId)
        .eq('device_id', req.device.id)
        .eq('status', 'delivering')
        .select('id, status')
        .maybeSingle()
    const delivery = checkSupabase(result)
    if (!delivery) throw httpError(404, 'Active delivery not found for this device.')
    res.json(delivery)
})

app.use('/api', router)
app.use((req, res) => res.status(404).json({ error: 'API route not found.' }))
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    const status = Number(error.status) || 500
    if (status >= 500) console.error(error)
    res.status(status).json({
        error: status >= 500 ? 'The server could not complete the request.' : error.message,
    })
})

export default app
