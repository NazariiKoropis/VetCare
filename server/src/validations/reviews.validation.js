import { z } from 'zod'
import { uuidField, searchField, createListQuerySchema } from '#validations/common.validation.js'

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

const reviewsQuerySchema = createListQuerySchema({
	sortFields: ['createdAt', 'rating'],
	filters: {
		rating: z.coerce
			.number({ message: 'Rating must be a number' })
			.int('Rating must be an integer')
			.min(1, 'Rating must be at least 1')
			.max(5, 'Rating must not exceed 5')
			.optional(),
		minRating: z.coerce
			.number({ message: 'Minimum rating must be a number' })
			.int('Minimum rating must be an integer')
			.min(1, 'Minimum rating must be at least 1')
			.max(5, 'Minimum rating must not exceed 5')
			.optional(),
		maxRating: z.coerce
			.number({ message: 'Maximum rating must be a number' })
			.int('Maximum rating must be an integer')
			.min(1, 'Maximum rating must be at least 1')
			.max(5, 'Maximum rating must not exceed 5')
			.optional()
	}
}).refine(
	(data) => data.minRating === undefined || data.maxRating === undefined || data.minRating <= data.maxRating,
	{
		message: '"minRating" must not be greater than "maxRating"',
		path: ['maxRating']
	}
)

const adminReviewsQuerySchema = createListQuerySchema({
	sortFields: ['createdAt', 'rating'],
	filters: {
		search: searchField,
		vetId: uuidField('Veterinarian ID').optional(),
		userId: uuidField('User ID').optional(),
		rating: z.coerce
			.number({ message: 'Rating must be a number' })
			.int('Rating must be an integer')
			.min(1, 'Rating must be at least 1')
			.max(5, 'Rating must not exceed 5')
			.optional(),
		minRating: z.coerce
			.number({ message: 'Minimum rating must be a number' })
			.int('Minimum rating must be an integer')
			.min(1, 'Minimum rating must be at least 1')
			.max(5, 'Minimum rating must not exceed 5')
			.optional(),
		maxRating: z.coerce
			.number({ message: 'Maximum rating must be a number' })
			.int('Maximum rating must be an integer')
			.min(1, 'Maximum rating must be at least 1')
			.max(5, 'Maximum rating must not exceed 5')
			.optional()
	}
}).refine(
	(data) => data.minRating === undefined || data.maxRating === undefined || data.minRating <= data.maxRating,
	{
		message: '"minRating" must not be greater than "maxRating"',
		path: ['maxRating']
	}
)

export { createSchema, updateSchema, reviewsQuerySchema, adminReviewsQuerySchema }
