import { z } from 'zod'

const createSchema = z.object({
	name: z
		.string({ message: 'Name is required' })
		.trim()
		.min(2, 'The name must contain at least 2 characters')
		.max(50, 'The name must not exceed 50 characters'),

	color: z
		.string()
		.trim()
		.regex(/^#([0-9A-Fa-f]{3}){1,2}$/, 'Color must be a valid HEX code (e.g. #3B82F6)')
		.optional()
})

const updateSchema = createSchema.partial()

export { createSchema, updateSchema }
