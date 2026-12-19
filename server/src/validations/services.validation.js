import { z } from 'zod'
import { SLOT_STEP_MINUTES } from '#utils/date-time.js'
import { uuidField, searchField, createListQuerySchema } from '#validations/common.validation.js'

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

	categoryId: uuidField('Category ID')
}

const createSchema = z.object({
	...baseServiceFields,
	durationMinutes: baseServiceFields.durationMinutes.default(30)
})

const updateSchema = z.object(baseServiceFields).partial()

const categoryIdsQueryField = z.preprocess((val) => {
	if (val === undefined || val === null || val === '') return undefined
	const rawList = Array.isArray(val) ? val : [val]
	const normalized = rawList
		.flatMap((item) => String(item).split(','))
		.map((item) => item.trim())
		.filter(Boolean)
	return normalized.length > 0 ? [...new Set(normalized)] : undefined
}, z.array(uuidField('Category ID')).optional())

const servicesQuerySchema = createListQuerySchema({
	sortFields: ['title', 'price', 'durationMinutes', 'category'],
	filters: {
		search: searchField,
		categoryId: uuidField('Category ID').optional(),
		categoryIds: categoryIdsQueryField,
		minPrice: z.coerce
			.number({ message: 'Minimum price must be a number' })
			.nonnegative('Minimum price cannot be negative')
			.optional(),
		maxPrice: z.coerce
			.number({ message: 'Maximum price must be a number' })
			.nonnegative('Maximum price cannot be negative')
			.optional()
	}
}).refine(
	(data) => data.minPrice === undefined || data.maxPrice === undefined || data.minPrice <= data.maxPrice,
	{
		message: '"minPrice" must not be greater than "maxPrice"',
		path: ['maxPrice']
	}
)

export { createSchema, updateSchema, servicesQuerySchema }
