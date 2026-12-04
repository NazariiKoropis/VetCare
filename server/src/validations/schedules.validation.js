import { z } from 'zod'
import { isTodayOrFuture, timeToMinutes } from '#utils/date-time.js'
import {
	dateStringField,
	timeField,
	uuidField,
	createListQuerySchema
} from '#validations/common.validation.js'

const MAX_BULK_DAYS = 366
const MS_PER_DAY = 24 * 60 * 60 * 1000

const futureOrTodayDateField = dateStringField.refine(
	isTodayOrFuture,
	'Schedule date cannot be in the past'
)

const shiftTimeFields = {
	startTime: timeField('Start time'),
	endTime: timeField('End time'),
	breakStart: timeField('Break start').nullable().optional(),
	breakEnd: timeField('Break end').nullable().optional()
}

const baseScheduleFields = {
	vetId: uuidField('Veterinarian ID'),
	date: futureOrTodayDateField,
	...shiftTimeFields
}

const validateTimeLogic = (data, ctx) => {
	const { startTime, endTime, breakStart, breakEnd } = data

	if (startTime && endTime) {
		if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['endTime'],
				message: 'End time must be later than start time'
			})
		}
	}

	const hasBreakStart = breakStart !== undefined && breakStart !== null
	const hasBreakEnd = breakEnd !== undefined && breakEnd !== null

	if (hasBreakStart !== hasBreakEnd) {
		ctx.addIssue({
			code: 'custom',
			path: [hasBreakStart ? 'breakEnd' : 'breakStart'],
			message: 'Both breakStart and breakEnd must be provided together'
		})
		return
	}

	if (hasBreakStart && hasBreakEnd) {
		const breakStartMin = timeToMinutes(breakStart)
		const breakEndMin = timeToMinutes(breakEnd)

		if (breakStartMin >= breakEndMin) {
			ctx.addIssue({
				code: 'custom',
				path: ['breakEnd'],
				message: 'Break end time must be later than break start time'
			})
		}

		if (startTime && breakStartMin < timeToMinutes(startTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['breakStart'],
				message: 'Break cannot start before the work shift begins'
			})
		}

		if (endTime && breakEndMin > timeToMinutes(endTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['breakEnd'],
				message: 'Break cannot end after the work shift finishes'
			})
		}
	}
}

const createSchema = z.object(baseScheduleFields).superRefine(validateTimeLogic)

const bulkCreateSchema = z
	.object({
		vetId: uuidField('Veterinarian ID'),
		...shiftTimeFields,
		from: futureOrTodayDateField.optional(),
		to: dateStringField.optional(),
		daysOfWeek: z
			.array(
				z
					.number({ message: 'Day of week must be an integer between 0 and 6' })
					.int('Day of week must be an integer')
					.min(0, 'Day of week must be between 0 and 6')
					.max(6, 'Day of week must be between 0 and 6')
			)
			.min(1, 'daysOfWeek cannot be empty when provided')
			.refine((days) => new Set(days).size === days.length, 'daysOfWeek must contain unique values')
			.optional(),
		dates: z
			.array(futureOrTodayDateField)
			.min(1, 'At least one date must be provided')
			.max(MAX_BULK_DAYS, `Cannot create more than ${MAX_BULK_DAYS} shifts at once`)
			.refine((dates) => new Set(dates).size === dates.length, 'Dates array must contain unique dates')
			.optional(),
		skipExisting: z.boolean({ message: 'skipExisting must be a boolean' }).optional().default(false)
	})
	.superRefine((data, ctx) => {
		validateTimeLogic(data, ctx)

		const hasDates = data.dates !== undefined
		const hasRangeFields =
			data.from !== undefined || data.to !== undefined || data.daysOfWeek !== undefined

		if (hasDates && hasRangeFields) {
			ctx.addIssue({
				code: 'custom',
				path: ['dates'],
				message: 'Provide either "dates" array or "from"/"to" date range, not both'
			})
			return
		}

		if (!hasDates) {
			if (data.from === undefined || data.to === undefined) {
				ctx.addIssue({
					code: 'custom',
					path: [data.from === undefined ? 'from' : 'to'],
					message: 'Either "dates" array or both "from" and "to" dates must be provided'
				})
				return
			}

			if (data.from > data.to) {
				ctx.addIssue({
					code: 'custom',
					path: ['to'],
					message: '"from" date must not be later than "to" date'
				})
				return
			}

			const spanDays =
				Math.round((Date.parse(`${data.to}T00:00:00.000Z`) - Date.parse(`${data.from}T00:00:00.000Z`)) / MS_PER_DAY) + 1

			if (spanDays > MAX_BULK_DAYS) {
				ctx.addIssue({
					code: 'custom',
					path: ['to'],
					message: `Date range cannot exceed ${MAX_BULK_DAYS} days`
				})
			}
		}
	})

const updateSchema = z
	.object(baseScheduleFields)
	.omit({ vetId: true, date: true })
	.partial()
	.superRefine(validateTimeLogic)

const scheduleQuerySchema = createListQuerySchema({
	sortFields: ['date'],
	filters: {
		from: dateStringField.optional(),
		to: dateStringField.optional()
	}
}).refine((data) => !data.from || !data.to || data.from <= data.to, {
	message: '"from" date must not be later than "to" date',
	path: ['to']
})

export { createSchema, bulkCreateSchema, updateSchema, scheduleQuerySchema }
