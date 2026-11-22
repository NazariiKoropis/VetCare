import { Gender } from '@prisma/client'
import { z } from 'zod'

const registerSchema = z.object({
	firstName: z
		.string({ message: 'Name is required' })
		.trim()
		.min(2, 'The name must contain at least 2 characters'),

	lastName: z
		.string({ message: 'Last name is required' })
		.trim()
		.min(2, 'Last name must contain at least 2 characters'),

	email: z
		.string({ message: 'Email is required' })
		.trim()
		.toLowerCase()
		.email('Incorrect email format'),

	password: z
		.string({ message: 'Password is required' })
		.min(6, 'Password must contain at least 6 characters'),

	phone: z
		.string()
		.trim()
		.optional(),

	gender: z.enum(Gender, {
		message: 'Invalid gender value (must be MALE, FEMALE, or OTHER)'
	}).optional(),

	birthDate: z.coerce
		.date({ message: 'Invalid date format' })
		.refine((date) => date <= new Date(), 'Birth date cannot be in the future')
		.nullable()
		.optional()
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

export { loginSchema, registerSchema }
