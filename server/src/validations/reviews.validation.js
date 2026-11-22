import { z } from 'zod'
import { uuidField } from '#validations/common.validation.js'

const baseReviewFields = {
	rating: z
		.number({ message: 'Rating is required' })
		.int('Rating must be an integer')
		.min(1, 'Rating must be at least 1')
		.max(5, 'Rating must not exceed 5'),
	title: z
		.string({ message: 'Title must be a string' })
		.trim()
		.min(2, 'Title must be at least 2 characters')
		.max(120, 'Title must not exceed 120 characters')
		.nullable()
		.optional(),
	comment: z
		.string({ message: 'Comment must be a string' })
		.trim()
		.max(2000, 'Comment must not exceed 2000 characters')
		.nullable()
		.optional()
}

const serviceIdsField = z
	.array(uuidField('Service ID'))
	.transform((ids) => [...new Set(ids)])

const createSchema = z.object({
	vetId: uuidField('Veterinarian ID'),
	...baseReviewFields,
	serviceIds: serviceIdsField.optional().default([])
})

const updateSchema = z
	.object({
		...baseReviewFields,
		serviceIds: serviceIdsField.optional()
	})
	.partial()

export { createSchema, updateSchema }
