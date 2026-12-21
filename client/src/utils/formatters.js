// Constants, config & utils
import { env } from '@config/env.js'

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T00:00:00(?:\.000)?Z)?$/

const formatPrice = (value, currency = '₴') => {
	const numeric = Number(value)

	if (!Number.isFinite(numeric)) return `0 ${currency}`

	const formatted = new Intl.NumberFormat('uk-UA', {
		minimumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
		maximumFractionDigits: 2,
	}).format(numeric)

	return `${formatted} ${currency}`
}

const formatDuration = (minutes) => {
	const numeric = Number(minutes)

	if (!Number.isFinite(numeric) || numeric <= 0) return '-'

	return `${numeric} хв`
}

const formatDate = (dateInput, options = {}) => {
	if (!dateInput) return '—'

	const date = dateInput instanceof Date ? dateInput : new Date(dateInput)

	if (Number.isNaN(date.getTime())) return '—'

	const isDateOnlyString =
		typeof dateInput === 'string' && DATE_ONLY_PATTERN.test(dateInput.trim())
	const hasTimeOptions =
		options.hour !== undefined ||
		options.minute !== undefined ||
		options.second !== undefined ||
		options.timeStyle !== undefined

	const resolvedTimeZone =
		options.timeZone ??
		(isDateOnlyString && !hasTimeOptions ? 'UTC' : env.clinicTimezone)

	return new Intl.DateTimeFormat('uk-UA', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		...options,
		timeZone: resolvedTimeZone,
	}).format(date)
}

const formatDateTime = (dateInput, options = {}) => {
	return formatDate(dateInput, {
		hour: '2-digit',
		minute: '2-digit',
		...options,
		timeZone: options.timeZone ?? env.clinicTimezone,
	})
}

const formatFullName = (user, fallback = '—') => {
	if (!user) return fallback

	const fullName = [user.firstName, user.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || user.email || fallback
}

const formatVetName = (vet, fallback = 'Ветеринар') => {
	const userObj = vet?.user ?? vet
	return formatFullName(userObj, fallback)
}

export {
	formatPrice,
	formatDuration,
	formatDate,
	formatDateTime,
	formatFullName,
	formatVetName,
}
