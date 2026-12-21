// Constants, config & utils
import { env } from '@config/env.js'

const getTodayDateString = (timeZone = env.clinicTimezone) => {
	try {
		return new Intl.DateTimeFormat('en-CA', {
			timeZone,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		}).format(new Date())
	} catch {
		return new Date().toISOString().slice(0, 10)
	}
}

const addDays = (dateStr, offset) => {
	const [year, month, day] = String(dateStr).split('-').map(Number)
	const date = new Date(Date.UTC(year, month - 1, day + offset))
	return date.toISOString().slice(0, 10)
}

const getMondayOfWeek = (dateStr) => {
	const [year, month, day] = String(dateStr).split('-').map(Number)
	const date = new Date(Date.UTC(year, month - 1, day))
	const dayOfWeek = date.getUTCDay()
	const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
	date.setUTCDate(date.getUTCDate() + diff)
	return date.toISOString().slice(0, 10)
}

const getMonthBounds = (dateStr) => {
	const [year, month] = String(dateStr).split('-').map(Number)
	const first = new Date(Date.UTC(year, month - 1, 1))
	const last = new Date(Date.UTC(year, month, 0))

	return {
		from: first.toISOString().slice(0, 10),
		to: last.toISOString().slice(0, 10),
		daysCount: last.getUTCDate(),
	}
}

export { getTodayDateString, addDays, getMondayOfWeek, getMonthBounds }
