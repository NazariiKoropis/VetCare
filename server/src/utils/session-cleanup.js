import { SESSION_CLEANUP_INTERVAL_MS } from '#configs/cookie.config.js'
import { authService } from '#services/auth.service.js'

let cleanupTimer = null

const startSessionCleanup = async (intervalMs = SESSION_CLEANUP_INTERVAL_MS) => {
	stopSessionCleanup()

	await authService.cleanupExpiredSessions().catch(() => {})

	cleanupTimer = setInterval(() => {
		authService.cleanupExpiredSessions().catch(() => {})
	}, intervalMs)

	cleanupTimer.unref()
}

const stopSessionCleanup = () => {
	if (cleanupTimer) {
		clearInterval(cleanupTimer)
		cleanupTimer = null
	}
}

export { startSessionCleanup, stopSessionCleanup }
