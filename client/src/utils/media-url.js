// Constants, config & utils
import { env } from '@config/env.js'

const UNSAFE_PROTOCOL_REGEX = /^(javascript|data|vbscript):/i
const HTTP_URL_REGEX = /^https?:\/\//i
const PRIVATE_RECORDS_SEGMENT = '/uploads/records'

const isPrivateRecordPath = (pathValue) =>
	pathValue === PRIVATE_RECORDS_SEGMENT ||
	pathValue.startsWith(`${PRIVATE_RECORDS_SEGMENT}/`)

const getMediaUrl = (rawPath) => {
	if (!rawPath || typeof rawPath !== 'string') return null

	const trimmed = rawPath.trim()
	if (!trimmed || UNSAFE_PROTOCOL_REGEX.test(trimmed)) return null

	if (HTTP_URL_REGEX.test(trimmed)) {
		try {
			const parsedUrl = new URL(trimmed)
			if (isPrivateRecordPath(parsedUrl.pathname)) return null
			return trimmed
		} catch {
			return null
		}
	}

	const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`

	if (isPrivateRecordPath(normalizedPath)) {
		return null
	}

	return env.staticBaseUrl
		? `${env.staticBaseUrl}${normalizedPath}`
		: normalizedPath
}

export { getMediaUrl }
