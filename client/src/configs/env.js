const toBoolean = (value, fallback = false) => {
	if (typeof value !== 'string') return fallback

	const normalized = value.trim().toLowerCase()
	if (normalized === 'true' || normalized === '1') return true
	if (normalized === 'false' || normalized === '0') return false
	return fallback
}

const stripTrailingSlash = (url) => url.replace(/\/+$/, '')

const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS)

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
const rawStaticBaseUrl = import.meta.env.VITE_STATIC_BASE_URL || ''

const env = {
	appName: import.meta.env.VITE_APP_NAME || 'VetCare',
	mode: import.meta.env.MODE || 'development',

	isDev: Boolean(import.meta.env.DEV),
	isProd: Boolean(import.meta.env.PROD),

	apiBaseUrl: stripTrailingSlash(rawApiBaseUrl),
	staticBaseUrl: rawStaticBaseUrl ? stripTrailingSlash(rawStaticBaseUrl) : '',
	apiTimeoutMs: Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 15000,

	clinicTimezone: import.meta.env.VITE_CLINIC_TIMEZONE || 'Europe/Kyiv',

	enableDebugLogs: toBoolean(
		import.meta.env.VITE_ENABLE_DEBUG_LOGS,
		Boolean(import.meta.env.DEV)
	),
}

export { env }
