import { DayOfWeek } from '@prisma/client'

const SLOT_STEP_MINUTES = 15

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/

const JS_DAY_TO_ENUM = [
	DayOfWeek.SUNDAY,
	DayOfWeek.MONDAY,
	DayOfWeek.TUESDAY,
	DayOfWeek.WEDNESDAY,
	DayOfWeek.THURSDAY,
	DayOfWeek.FRIDAY,
	DayOfWeek.SATURDAY
]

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

const formatLocalDate = (date = new Date()) => {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

const getTodayBounds = () => {
	const now = new Date()
	return {
		todayStr: formatLocalDate(now),
		currentMinutes: now.getHours() * 60 + now.getMinutes()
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
	DATE_REGEX,
	TIME_REGEX,
	JS_DAY_TO_ENUM,
	timeToMinutes,
	minutesToTime,
	parseDateOnly,
	formatLocalDate,
	getTodayBounds,
	isValidCalendarDate,
	isTodayOrFuture,
	intervalsOverlap
}
