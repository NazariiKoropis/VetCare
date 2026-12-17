import { z } from 'zod'
import { searchField, createListQuerySchema } from '#validations/common.validation.js'

const DEFAULT_CATEGORY_COLOR = '#1E3F35'
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/

const hexColorField = z.preprocess(
	(val) => {
		if (val === undefined) return undefined
		if (val === null) return DEFAULT_CATEGORY_COLOR
		if (typeof val === 'string' && val.trim() === '') return DEFAULT_CATEGORY_COLOR
		return val
	},
	z
		.string({ message: 'Color must be a string' })
		.trim()
		.regex(HEX_COLOR_REGEX, 'Color must be a valid HEX code (e.g. #1E3F35)')
		.transform((val) => val.toUpperCase())
		.optional()
)

const createSchema = z.object({
	name: z
		.string({ message: 'Name is required' })
		.trim()
		.min(2, 'The name must contain at least 2 characters')
		.max(50, 'The name must not exceed 50 characters'),

	color: hexColorField
})

const updateSchema = createSchema.partial()

const serviceCategoriesQuerySchema = createListQuerySchema({
	sortFields: ['name'],
	filters: {
		search: searchField
	}
})

export { createSchema, updateSchema, serviceCategoriesQuerySchema }
