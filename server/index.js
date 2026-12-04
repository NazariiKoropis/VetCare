import 'express-async-errors'
import express from 'express'
import { prisma } from '#configs/prisma.js'
import errorMiddleware from '#middlewares/error.middleware.js'
import { apiLimiter } from '#middlewares/rate-limit.middleware.js'
import router from '#routes/index.js'
import { authService } from '#services/auth.service.js'
import ApiError from '#utils/api-error.js'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import "dotenv/config"
import helmet from 'helmet'
import path, { dirname } from 'path'
import morgan from 'morgan'

const __dirname = dirname(import.meta.filename)

const PORT = process.env.PORT || 4000
const HOST = process.env.SERVER_HOST || 'localhost'

const app = express()

app.set('trust proxy', 1)

app.use(morgan('dev'))

app.use(helmet({
	crossOriginResourcePolicy: { policy: 'cross-origin' }
}))

app.use(
	cors({
		origin: process.env.CLIENT_URL || 'http://localhost:5173',
		credentials: true
	})
)

app.use(express.json())
app.use(cookieParser())

app.use('/uploads/vets', express.static(path.resolve(__dirname, 'uploads/vets')))
app.use('/uploads/pets', express.static(path.resolve(__dirname, 'uploads/pets')))

app.get('/health', async (req, res) => {
	res.status(200).json({ status: 'OK', uptime: process.uptime() })
})

app.use('/api', apiLimiter, router)

app.use('*', (req, res, next) => {
	next(ApiError.notFound(`Route ${req.originalUrl} not found`))
})

app.use(errorMiddleware)

const SESSION_CLEANUP_INTERVAL_MS = 60 * 60 * 1000 // 1 hour
let sessionCleanupTimer = null

const start = async () => {
	try {
		await prisma.$connect()
		console.log('✅ Connected to PostgreSQL via Prisma successfully!')

		await authService.cleanupExpiredSessions().catch(() => {})
		sessionCleanupTimer = setInterval(() => {
			authService.cleanupExpiredSessions().catch(() => {})
		}, SESSION_CLEANUP_INTERVAL_MS)
		sessionCleanupTimer.unref()

		app.listen(PORT, HOST, () => {
			console.log(`🚀 Server is running on http://${HOST}:${PORT}`)
		})
	} catch (e) {
		console.error('❌ Failed to connect to database or start server:', e.message)
		await prisma.$disconnect()
		process.exit(1)
	}
}

start()

process.on('unhandledRejection', (reason) => {
	console.error('⚠️ [Warning] Unhandled Rejection:', reason)
})

process.on('uncaughtException', (err) => {
	console.error('💥 [Critical] Uncaught Exception:', err)
})

const gracefulShutdown = async () => {
	console.log('\n🛑 Shutting down gracefully...')
	if (sessionCleanupTimer) {
		clearInterval(sessionCleanupTimer)
	}
	await prisma.$disconnect()
	process.exit(0)
}

process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)
