import { z } from 'zod'
import { SLOT_STEP_MINUTES } from '#utils/date-time.js'

const baseServiceFields = {
	title: z
		.string({ message: 'Title is required' })
		.trim()
		.min(2, 'Title must contain at least 2 characters')
		.max(100, 'Title must not exceed 100 characters'),

	description: z
		.string()
		.trim()
		.max(1000, 'Description must not exceed 1000 characters')
		.nullable()
		.optional(),

	price: z
		.number({ message: 'Price is required and must be a number' })
		.positive('Price must be greater than 0'),

	durationMinutes: z
		.number({ message: 'Duration must be a number' })
		.int('Duration must be an integer')
		.min(SLOT_STEP_MINUTES, `Duration must be at least ${SLOT_STEP_MINUTES} minutes`)
		.max(240, 'Duration must not exceed 240 minutes')
		.refine(
			(val) => val % SLOT_STEP_MINUTES === 0,
			`Duration must be a multiple of ${SLOT_STEP_MINUTES} minutes`
		),

	category: z
		.string({ message: 'Category is required' })
		.trim()
		.min(2, 'Category must contain at least 2 characters')
		.max(50, 'Category must not exceed 50 characters')
}

const createSchema = z.object({
	...baseServiceFields,
	durationMinutes: baseServiceFields.durationMinutes.default(30)
})

const updateSchema = z.object(baseServiceFields).partial()

export { createSchema, updateSchema }
