import { z } from 'zod'

const idSchema = z.string({ message: 'ID is required' }).uuid('Invalid ID format')

const idParamSchema = z.object({
	id: idSchema
})

export { idSchema, idParamSchema }
