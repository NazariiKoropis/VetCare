import { Gender } from '@prisma/client'
import { z } from 'zod'

const profileFields = {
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
		.union([
			z
				.string()
				.trim()
				.min(10, 'Phone number must contain at least 10 characters')
				.max(20, 'Phone number must not exceed 20 characters'),
			z.literal('').transform(() => null)
		])
		.nullable()
		.optional(),

	gender: z
		.enum(Gender, {
			message: 'Invalid gender value (must be MALE, FEMALE, or OTHER)'
		})
		.nullable()
		.optional(),

	birthDate: z.preprocess(
		(val) => (val === '' ? null : val),
		z.coerce
			.date({ message: 'Invalid birth date format' })
			.refine((date) => date <= new Date(), 'Birth date cannot be in the future')
			.nullable()
			.optional()
	)
}

const registerSchema = z.object({
	...profileFields,

	email: z
		.string({ message: 'Email is required' })
		.trim()
		.toLowerCase()
		.email('Incorrect email format'),

	password: z
		.string({ message: 'Password is required' })
		.min(6, 'Password must contain at least 6 characters')
		.max(128, 'Password must not exceed 128 characters')
})

const loginSchema = z.object({
	email: z
		.string({ message: 'Email is required' })
		.trim()
		.toLowerCase()
		.email('Invalid email'),

	password: z
		.string({ message: 'Password is required' })
		.min(1, 'Password cannot be empty')
})

const updateProfileSchema = z
	.object(profileFields)
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: 'At least one profile field must be provided for update'
	})

const changePasswordSchema = z
	.object({
		currentPassword: z
			.string({ message: 'Current password is required' })
			.min(1, 'Current password cannot be empty'),
		newPassword: z
			.string({ message: 'New password is required' })
			.min(6, 'New password must contain at least 6 characters')
			.max(128, 'New password must not exceed 128 characters')
	})
	.refine((data) => data.currentPassword !== data.newPassword, {
		message: 'New password must be different from the current password',
		path: ['newPassword']
	})

export {
	loginSchema,
	registerSchema,
	updateProfileSchema,
	changePasswordSchema
}
