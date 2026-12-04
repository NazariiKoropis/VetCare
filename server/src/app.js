import 'express-async-errors'
import path, { dirname } from 'path'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { prisma } from '#configs/prisma.js'
import errorMiddleware from '#middlewares/error.middleware.js'
import { apiLimiter } from '#middlewares/rate-limit.middleware.js'
import router from '#routes/index.js'
import ApiError from '#utils/api-error.js'

const __dirname = dirname(import.meta.filename)
const SERVER_ROOT = path.resolve(__dirname, '..')

const app = express()

app.set('trust proxy', 1)

app.use(morgan('dev'))

app.use(
	helmet({
		crossOriginResourcePolicy: { policy: 'cross-origin' }
	})
)

app.use(
	cors({
		origin: process.env.CLIENT_URL || 'http://localhost:5173',
		credentials: true
	})
)

app.use(express.json())
app.use(cookieParser())

app.use('/uploads/vets', express.static(path.resolve(SERVER_ROOT, 'uploads/vets')))
app.use('/uploads/pets', express.static(path.resolve(SERVER_ROOT, 'uploads/pets')))

const healthHandler = async (req, res) => {
	try {
		await prisma.$queryRaw`SELECT 1`

		return res.status(200).json({
			success: true,
			status: 'OK',
			uptime: process.uptime(),
			message: 'Service is healthy',
			data: {
				status: 'OK',
				uptime: process.uptime()
			}
		})
	} catch {
		return res.status(503).json({
			success: false,
			status: 'ERROR',
			uptime: process.uptime(),
			message: 'Database connection is unavailable',
			errors: []
		})
	}
}

app.get(['/health', '/api/health'], healthHandler)

app.use('/api', apiLimiter, router)

app.use('*', (req, res, next) => {
	next(ApiError.notFound(`Route ${req.originalUrl} not found`))
})

app.use(errorMiddleware)

export { app }
