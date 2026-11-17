import { z } from 'zod'
import { DayOfWeek } from '@prisma/client'
import { timeToMinutes } from '#utils/date-time.js'
import { uuidField, timeField } from '#validations/common.validation.js'

const baseScheduleFields = {
	vetId: uuidField('Veterinarian ID'),

	dayOfWeek: z.enum(DayOfWeek, {
		message: 'Invalid day of week (must be MONDAY through SUNDAY)'
	}),

	startTime: timeField('Start time'),
	endTime: timeField('End time'),

	breakStart: timeField('Break start').nullable().optional(),
	breakEnd: timeField('Break end').nullable().optional()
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

const updateSchema = z
	.object(baseScheduleFields)
	.omit({ vetId: true, dayOfWeek: true })
	.partial()
	.superRefine(validateTimeLogic)

export { createSchema, updateSchema }
