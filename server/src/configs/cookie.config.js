import 'dotenv/config'

const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS) || 1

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

export {
	REFRESH_TOKEN_DAYS,
	JWT_ACCESS_EXPIRES_IN,
	JWT_REFRESH_EXPIRES_IN,
	COOKIE_MAX_AGE_MS,
	COOKIE_OPTIONS,
	CLEAR_COOKIE_OPTIONS
}
