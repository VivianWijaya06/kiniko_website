import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import authRoutes from './routes/auth.routes.js'
import teacherRoutes from './routes/teacher.routes.js'
import quizSetRoutes from './routes/quiz-set.routes.js'
import deviceRoutes from './routes/device.routes.js'
import deliveryRoutes from './routes/delivery.routes.js'
import { errorMiddleware } from './middleware/error.middleware.js'

const app = express()

app.use(
    cors({
        origin(origin, callback) {
            const allowed = (process.env.CORS_ORIGINS ?? '')
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)

            if (!origin || allowed.includes(origin)) {
                return callback(null, true)
            }

            return callback(
                Object.assign(
                    new Error('This origin is not allowed by the API CORS policy.'),
                    { status: 403 },
                ),
            )
        },
        allowedHeaders: ['Authorization', 'Content-Type', 'X-Device-Token'],
    }),
)

app.use(express.json({ limit: '25mb' }))

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
})

app.use('/api', authRoutes)
app.use('/api/teachers', teacherRoutes)
app.use('/api/quiz-sets', quizSetRoutes)
app.use('/api', deviceRoutes)
app.use('/api', deliveryRoutes)

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API route not found.' })
})

app.use(errorMiddleware)

export default app