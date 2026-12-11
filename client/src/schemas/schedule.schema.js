// External libraries
import { z } from 'zod'

// State & schemas
import {
	dateField,
	futureOrTodayDateField,
	normalizeEmptyToUndefined,
	optionalTimeField,
	preprocessRequiredNumber,
	timeField,
	timeToMinutes,
	uuidField,
} from '@schemas/common.schema.js'

const MAX_BULK_DAYS = 366
const MS_PER_DAY = 24 * 60 * 60 * 1000

const shiftTimeFields = {
	startTime: timeField('Час початку зміни'),
	endTime: timeField('Час завершення зміни'),
	breakStart: optionalTimeField('Початок перерви'),
	breakEnd: optionalTimeField('Завершення перерви'),
}

const baseScheduleFields = {
	vetId: uuidField('Ветеринар'),
	date: futureOrTodayDateField('Дата зміни'),
	...shiftTimeFields,
}

const validateShiftTimeChronology = (data, ctx) => {
	const { startTime, endTime, breakStart, breakEnd } = data

	if (startTime && endTime) {
		if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['endTime'],
				message: 'Час завершення зміни має бути пізнішим за час початку',
			})
		}
	}

	const hasBreakStart = breakStart !== undefined && breakStart !== null
	const hasBreakEnd = breakEnd !== undefined && breakEnd !== null

	if (hasBreakStart !== hasBreakEnd) {
		ctx.addIssue({
			code: 'custom',
			path: [hasBreakStart ? 'breakEnd' : 'breakStart'],
			message: 'Вкажіть одночасно і початок, і завершення перерви',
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
				message: 'Час завершення перерви має бути пізнішим за час її початку',
			})
		}

		if (startTime && breakStartMin < timeToMinutes(startTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['breakStart'],
				message: 'Перерва не може починатися раніше початку робочої зміни',
			})
		}

		if (endTime && breakEndMin > timeToMinutes(endTime)) {
			ctx.addIssue({
				code: 'custom',
				path: ['breakEnd'],
				message: 'Перерва не може закінчуватися пізніше завершення робочої зміни',
			})
		}
	}
}

const createScheduleSchema = z
	.object(baseScheduleFields)
	.superRefine(validateShiftTimeChronology)

const updateScheduleSchema = z
	.object(shiftTimeFields)
	.partial()
	.superRefine(validateShiftTimeChronology)

const dayOfWeekItemSchema = z.preprocess(
	preprocessRequiredNumber,
	z
		.number({ message: 'День тижня має бути числом від 0 до 6' })
		.int({ message: 'День тижня має бути цілим числом' })
		.min(0, { message: 'День тижня має бути в межах від 0 до 6' })
		.max(6, { message: 'День тижня має бути в межах від 0 до 6' })
)

const bulkScheduleSchema = z
	.object({
		vetId: uuidField('Ветеринар'),
		...shiftTimeFields,
		from: z.preprocess(
			normalizeEmptyToUndefined,
			futureOrTodayDateField('Дата початку періоду').optional()
		),
		to: z.preprocess(
			normalizeEmptyToUndefined,
			dateField('Дата завершення періоду').optional()
		),
		daysOfWeek: z
			.array(dayOfWeekItemSchema)
			.min(1, { message: 'Оберіть хоча б один день тижня' })
			.refine((days) => new Set(days).size === days.length, {
				message: 'Дні тижня не повинні дублюватися',
			})
			.optional(),
		dates: z
			.array(futureOrTodayDateField('Дата зміни'))
			.min(1, { message: 'Оберіть хоча б одну дату' })
			.max(MAX_BULK_DAYS, {
				message: `Не можна створити більше ніж ${MAX_BULK_DAYS} змін за один раз`,
			})
			.refine((dates) => new Set(dates).size === dates.length, {
				message: 'Список дат не повинен містити дублікати',
			})
			.optional(),
		skipExisting: z
			.boolean({ message: 'Поле пропуску наявних змін має бути логічним значенням' })
			.optional()
			.default(false),
	})
	.superRefine((data, ctx) => {
		validateShiftTimeChronology(data, ctx)

		const hasDates = data.dates !== undefined
		const hasRangeFields =
			data.from !== undefined ||
			data.to !== undefined ||
			data.daysOfWeek !== undefined

		if (hasDates && hasRangeFields) {
			ctx.addIssue({
				code: 'custom',
				path: ['dates'],
				message: 'Вкажіть або масив конкретних дат, або діапазон «З» / «По», але не обидва одночасно',
			})
			return
		}

		if (!hasDates) {
			if (data.from === undefined || data.to === undefined) {
				ctx.addIssue({
					code: 'custom',
					path: [data.from === undefined ? 'from' : 'to'],
					message: 'Вкажіть обидві дати періоду («З» та «По») або перелік конкретних дат',
				})
				return
			}

			if (data.from > data.to) {
				ctx.addIssue({
					code: 'custom',
					path: ['to'],
					message: 'Дата завершення періоду не може бути ранішою за дату початку',
				})
				return
			}

			const spanDays =
				Math.round(
					(Date.parse(`${data.to}T00:00:00.000Z`) -
						Date.parse(`${data.from}T00:00:00.000Z`)) /
						MS_PER_DAY
				) + 1

			if (spanDays > MAX_BULK_DAYS) {
				ctx.addIssue({
					code: 'custom',
					path: ['to'],
					message: `Діапазон дат не може перевищувати ${MAX_BULK_DAYS} днів`,
				})
			}
		}
	})

export {
	shiftTimeFields,
	baseScheduleFields,
	createScheduleSchema,
	updateScheduleSchema,
	bulkScheduleSchema,
}
