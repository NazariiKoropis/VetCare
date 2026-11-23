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

const paginationFields = {
	page: z.coerce
		.number({ message: 'Page must be a number' })
		.int('Page must be an integer')
		.min(1, 'Page must be at least 1')
		.default(1),
	limit: z.coerce
		.number({ message: 'Limit must be a number' })
		.int('Limit must be an integer')
		.min(1, 'Limit must be at least 1')
		.max(100, 'Limit must not exceed 100')
		.default(20),
	sortOrder: z
		.enum(['asc', 'desc'], { message: 'Sort order must be asc or desc' })
		.optional()
}

const searchField = z
	.string({ message: 'Search must be a string' })
	.trim()
	.min(1, 'Search cannot be empty')
	.max(100, 'Search must not exceed 100 characters')
	.optional()

const createListQuerySchema = ({ sortFields = [], filters = {} } = {}) =>
	z.object({
		...paginationFields,
		...(sortFields.length > 0 && {
			sortBy: z
				.enum(sortFields, {
					message: `Invalid sortBy value (allowed: ${sortFields.join(', ')})`
				})
				.optional()
		}),
		...filters
	})

export {
	idSchema,
	uuidField,
	timeField,
	dateStringField,
	paginationFields,
	searchField,
	createListQuerySchema
}
