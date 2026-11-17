import { z } from 'zod'
import { DATE_REGEX, TIME_REGEX, isValidCalendarDate } from '#utils/date-time.js'

const idSchema = z.string({ message: 'ID is required' }).uuid('Invalid ID format')

const uuidField = (label) =>
	z
		.string({ message: `${label} is required` })
		.uuid(`Invalid ${label.toLowerCase()} UUID`)

const timeField = (label) =>
	z
		.string({ message: `${label} is required` })
		.trim()
		.regex(TIME_REGEX, `${label} must be in HH:mm format (00:00 - 23:59)`)

const dateStringField = z
	.string({ message: 'Date is required' })
	.trim()
	.regex(DATE_REGEX, 'Date must be in YYYY-MM-DD format')
	.refine(isValidCalendarDate, 'Invalid calendar date')

export { idSchema, uuidField, timeField, dateStringField }
