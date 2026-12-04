import { z } from 'zod'
import { Role } from '@prisma/client'
import { searchField, createListQuerySchema } from '#validations/common.validation.js'

const usersQuerySchema = createListQuerySchema({
	sortFields: ['createdAt', 'email', 'lastName', 'role'],
	filters: {
		search: searchField,
		role: z
			.enum(Role, {
				message: 'Invalid role value (must be CLIENT, VET, or ADMIN)'
			})
			.optional()
	}
})

export { usersQuerySchema }
