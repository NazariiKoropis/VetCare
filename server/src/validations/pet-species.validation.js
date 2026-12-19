import { z } from 'zod'
import { searchField, createListQuerySchema } from '#validations/common.validation.js'

const CODE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const createSchema = z.object({
	code: z
		.string({ message: 'Code is required' })
		.trim()
		.toLowerCase()
		.min(2, 'The code must contain at least 2 characters')
		.max(40, 'The code must not exceed 40 characters')
		.regex(CODE_REGEX, 'Code must be lowercase kebab-case (e.g. guinea-pig)'),

	name: z
		.string({ message: 'Name is required' })
		.trim()
		.min(2, 'The name must contain at least 2 characters')
		.max(50, 'The name must not exceed 50 characters')
})

const updateSchema = createSchema.partial()

const petSpeciesQuerySchema = createListQuerySchema({
	sortFields: ['name', 'code'],
	filters: {
		search: searchField
	}
})

export { createSchema, updateSchema, petSpeciesQuerySchema }
