import { z } from 'zod'
import { Gender, Role } from '@prisma/client'
import { searchField, createListQuerySchema } from '#validations/common.validation.js'

const roleEnum = z.enum(Role, {
	message: 'Invalid role value (must be CLIENT, VET, or ADMIN)'
})

const usersQuerySchema = createListQuerySchema({
	sortFields: ['createdAt', 'email', 'lastName', 'role'],
	filters: {
		search: searchField,
		role: roleEnum.optional()
	}
})

const createUserSchema = z
	.object({
		email: z
			.string({ message: 'Email is required' })
			.trim()
			.toLowerCase()
			.email('Invalid email address'),

		password: z
			.string({ message: 'Password is required' })
			.min(6, 'Password must be at least 6 characters long')
			.max(128, 'Password cannot exceed 128 characters'),

		firstName: z
			.string({ message: 'First name is required' })
			.trim()
			.min(2, 'First name must contain at least 2 characters')
			.max(50, 'First name must not exceed 50 characters'),

		lastName: z
			.string({ message: 'Last name is required' })
			.trim()
			.min(2, 'Last name must contain at least 2 characters')
			.max(50, 'Last name must not exceed 50 characters'),

		phone: z
			.string()
			.trim()
			.min(10, 'Phone number must contain at least 10 characters')
			.max(20, 'Phone number must not exceed 20 characters')
			.nullable()
			.optional()
			.or(z.literal(''))
			.transform((val) => val || null),

		gender: z
			.enum(Gender, {
				message: 'Invalid gender value (must be MALE, FEMALE, or OTHER)'
			})
			.nullable()
			.optional(),

		birthDate: z.coerce
			.date({ message: 'Invalid birth date format' })
			.refine((date) => date <= new Date(), 'Birth date cannot be in the future')
			.nullable()
			.optional(),

		role: roleEnum.default(Role.CLIENT),

		specialization: z
			.string()
			.trim()
			.max(100, 'Specialization must not exceed 100 characters')
			.nullable()
			.optional()
			.or(z.literal(''))
			.transform((val) => val || null)
	})
	.superRefine((data, ctx) => {
		if (data.role === Role.VET) {
			if (!data.specialization || data.specialization.length < 2) {
				ctx.addIssue({
					code: 'custom',
					path: ['specialization'],
					message: 'Specialization is required for veterinarians (at least 2 characters)'
				})
			}
		}
	})

const updateUserRoleSchema = z
	.object({
		role: roleEnum,
		specialization: z
			.string()
			.trim()
			.max(100, 'Specialization must not exceed 100 characters')
			.nullable()
			.optional()
			.or(z.literal(''))
			.transform((val) => val || null)
	})
	.superRefine((data, ctx) => {
		if (data.role === Role.VET && data.specialization !== null && data.specialization !== undefined) {
			if (data.specialization.length < 2) {
				ctx.addIssue({
					code: 'custom',
					path: ['specialization'],
					message: 'Specialization must contain at least 2 characters'
				})
			}
		}
	})

export { usersQuerySchema, createUserSchema, updateUserRoleSchema }