// Constants, config & utils
import { env } from '@config/env.js'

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

	if (Number.isNaN(date.getTime())) return '-'

	return new Intl.DateTimeFormat('uk-UA', {
		timeZone: env.clinicTimezone,
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		...options,
	}).format(date)

}

export { formatPrice, formatDuration, formatDate }
