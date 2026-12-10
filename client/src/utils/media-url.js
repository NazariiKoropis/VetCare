// Constants, config & utils
import { env } from '@config/env.js'

const UNSAFE_PROTOCOL_REGEX = /^(javascript|data|vbscript):/i

const HTTP_URL_REGEX = /^https?:\/\//i

const getMediaUrl = (rawPath) => {
	if (!rawPath || typeof rawPath !== 'string') return null

	const trimmed = rawPath.trim()
	if (!trimmed || UNSAFE_PROTOCOL_REGEX.test(trimmed)) return null

	if (HTTP_URL_REGEX.test(trimmed)) return trimmed

	const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
	return env.staticBaseUrl ? `${env.staticBaseUrl}${normalizedPath}` : normalizedPath
}

export { getMediaUrl }
