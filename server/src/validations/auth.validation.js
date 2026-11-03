import { Gender } from '@prisma/client'
import { z } from 'zod'

const registerSchema = z.object({
	firstName: z
		.string({ required_error: "Name is required" })
		.min(2, "The name must contain at least 2 characters")
		.trim(),
	lastName: z
		.string({ required_error: "Last name is required" })
		.min(2, 'Last name must contain at least 2 characters')
		.trim(),
	email: z
		.string({ required_error: "Email is required" })
		.email('Incorrect email format')
		.toLowerCase()
		.trim(),
	password: z
		.string({ required_error: "Password is required" })
		.min(6, 'Password must contain at least 6 characters'),
	phone: z.string().optional(),
	gender: z.enum(Gender).optional(),
	birthDate: z.string().datetime().optional()
})

const loginSchema = z.object({
	email: z
		.string({ required_error: "Email is required" })
		.email('Invalid email')
		.toLowerCase()
		.trim(),
	password: z
		.string({ required_error: "Password is required" })
		.min(1, "Password cannot be empty")
})

export { loginSchema, registerSchema }
