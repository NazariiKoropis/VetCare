import 'dotenv/config'
import { app } from '#app.js'
import { prisma } from '#configs/prisma.js'
import { startSessionCleanup, stopSessionCleanup } from '#utils/session-cleanup.js'

const PORT = process.env.PORT || 4000
const HOST = process.env.SERVER_HOST || 'localhost'

let server = null
let isShuttingDown = false

const start = async () => {
	try {
		await prisma.$connect()
		console.log('✅ Connected to PostgreSQL via Prisma successfully!')

		await startSessionCleanup()

		server = app.listen(PORT, HOST, () => {
			console.log(`🚀 Server is running on http://${HOST}:${PORT}`)
		})
	} catch (e) {
		console.error('❌ Failed to connect to database or start server:', e.message)
		stopSessionCleanup()
		await prisma.$disconnect()
		process.exit(1)
	}
}

const gracefulShutdown = async () => {
	if (isShuttingDown) return
	isShuttingDown = true

	console.log('\n🛑 Shutting down gracefully...')
	stopSessionCleanup()

	if (server) {
		await new Promise((resolve) => server.close(resolve))
	}

	await prisma.$disconnect()
	process.exit(0)
}

process.on('unhandledRejection', (reason) => {
	console.error('⚠️ [Warning] Unhandled Rejection:', reason)
})

process.on('uncaughtException', (err) => {
	console.error('💥 [Critical] Uncaught Exception:', err)
})

process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)

start()
