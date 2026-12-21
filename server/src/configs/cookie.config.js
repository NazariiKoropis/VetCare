import 'dotenv/config'

const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS) || 1

const parsedCleanupMinutes = Number(process.env.SESSION_CLEANUP_INTERVAL_MINUTES)

const SESSION_CLEANUP_INTERVAL_MINUTES = parsedCleanupMinutes > 0 ? parsedCleanupMinutes : 60
const SESSION_CLEANUP_INTERVAL_MS = SESSION_CLEANUP_INTERVAL_MINUTES * 60 * 1000

const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '5m'
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || `${REFRESH_TOKEN_DAYS}d`

const COOKIE_MAX_AGE_MS = REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000

const COOKIE_OPTIONS = {
	maxAge: COOKIE_MAX_AGE_MS,
	httpOnly: true,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production'
}

const CLEAR_COOKIE_OPTIONS = {
	httpOnly: true,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production'
}

const SESSION_HINT_COOKIE_NAME = 'vetcare_has_session'

const SESSION_HINT_COOKIE_OPTIONS = {
	maxAge: COOKIE_MAX_AGE_MS,
	httpOnly: false,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production',
	path: '/'
}

const CLEAR_SESSION_HINT_COOKIE_OPTIONS = {
	httpOnly: false,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production',
	path: '/'
}

export {
	REFRESH_TOKEN_DAYS,
	SESSION_CLEANUP_INTERVAL_MINUTES,
	SESSION_CLEANUP_INTERVAL_MS,
	JWT_ACCESS_EXPIRES_IN,
	JWT_REFRESH_EXPIRES_IN,
	COOKIE_MAX_AGE_MS,
	COOKIE_OPTIONS,
	CLEAR_COOKIE_OPTIONS,
	SESSION_HINT_COOKIE_NAME,
	SESSION_HINT_COOKIE_OPTIONS,
	CLEAR_SESSION_HINT_COOKIE_OPTIONS
}
