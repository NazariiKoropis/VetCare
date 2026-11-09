import { z } from 'zod'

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
		.positive('Duration must be greater than 0'),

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
