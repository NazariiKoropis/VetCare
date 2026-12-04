import 'dotenv/config'

const SLOT_STEP_MINUTES = 15
const FALLBACK_CLINIC_TIMEZONE = 'Europe/Kyiv'

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/

const createTimezoneFormatter = (timeZone) =>
	new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	})

const resolveValidTimezone = (rawTimezone) => {
	const candidate = typeof rawTimezone === 'string' ? rawTimezone.trim() : ''
	if (!candidate) return FALLBACK_CLINIC_TIMEZONE

	try {
		createTimezoneFormatter(candidate)
		return candidate
	} catch {
		return FALLBACK_CLINIC_TIMEZONE
	}
}

const CLINIC_TIMEZONE = resolveValidTimezone(
	process.env.CLINIC_TIMEZONE || process.env.TZ || FALLBACK_CLINIC_TIMEZONE
)
const defaultClinicFormatter = createTimezoneFormatter(CLINIC_TIMEZONE)

const getClinicFormatter = (overrideTimeZone) => {
	if (overrideTimeZone === undefined) {
		return defaultClinicFormatter
	}

	return createTimezoneFormatter(resolveValidTimezone(overrideTimeZone))
}

const getClinicDateTimeParts = (date = new Date(), overrideTimeZone) => {
	const targetDate = date instanceof Date ? date : new Date()
	const parts = getClinicFormatter(overrideTimeZone).formatToParts(targetDate)
	const map = {}

	for (const part of parts) {
		if (part.type !== 'literal') {
			map[part.type] = part.value
		}
	}

	return {
		dateStr: `${map.year}-${map.month}-${map.day}`,
		hours: Number(map.hour) % 24,
		minutes: Number(map.minute)
	}
}

const timeToMinutes = (timeStr) => {
	const [hours, minutes] = timeStr.split(':').map(Number)
	return hours * 60 + minutes
}

const minutesToTime = (totalMinutes) => {
	const hours = Math.floor(totalMinutes / 60)
	const minutes = totalMinutes % 60
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

const parseDateOnly = (dateStr) => new Date(`${dateStr}T00:00:00.000Z`)

const formatLocalDate = (date = new Date(), overrideTimeZone) =>
	getClinicDateTimeParts(date, overrideTimeZone).dateStr

const getTodayBounds = (now = new Date(), overrideTimeZone) => {
	const { dateStr, hours, minutes } = getClinicDateTimeParts(now, overrideTimeZone)
	return {
		todayStr: dateStr,
		currentMinutes: hours * 60 + minutes
	}
}

const isValidCalendarDate = (dateStr) => {
	const [year, month, day] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(year, month - 1, day))

	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	)
}

const isTodayOrFuture = (dateStr) => dateStr >= formatLocalDate()

const intervalsOverlap = (startA, endA, startB, endB) => startA < endB && endA > startB

export {
	SLOT_STEP_MINUTES,
	CLINIC_TIMEZONE,
	DATE_REGEX,
	TIME_REGEX,
	timeToMinutes,
	minutesToTime,
	parseDateOnly,
	formatLocalDate,
	getTodayBounds,
	isValidCalendarDate,
	isTodayOrFuture,
	intervalsOverlap
}
