import { z } from 'zod'

const createVetSchema = z.object({

	email: z
		.string({ message: 'Email is required' })
		.trim()
		.email({ message: 'Invalid email address' }),

	password: z
		.string({ message: 'Password is required' })
		.min(6, { message: 'Password must be at least 6 characters long' }),

	firstName: z
		.string({ message: 'First name is required' })
		.trim()
		.min(2, { message: 'First name must contain at least 2 characters' }),

	lastName: z
		.string({ message: 'Last name is required' })
		.trim()
		.min(2, { message: 'Last name must contain at least 2 characters' }),

	phone: z
		.string({ message: 'Phone number is required' })
		.trim()
		.min(10, { message: 'Phone number must contain at least 10 characters' }),


	specialization: z
		.string({ message: 'Specialization is required' })
		.trim()
		.min(2, { message: 'Specialization must contain at least 2 characters' }),

	experienceYears: z
		.number({ message: 'Experience must be a number' })
		.int({ message: 'Experience must be an integer' })
		.min(0, { message: 'Experience cannot be negative' }),

	bio: z
		.string()
		.trim()
		.max(2000, { message: 'Bio cannot exceed 2000 characters' })
		.nullable()
		.optional(),

	tagIds: z
		.array(z.string().uuid({ message: 'Invalid tag UUID' }))
		.optional()
		.default([]),

	serviceIds: z
		.array(z.string().uuid({ message: 'Invalid service UUID' }))
		.optional()
		.default([])
})

const updateVetSchema = z.object({
	firstName: z.string().trim().min(2).optional(),
	lastName: z.string().trim().min(2).optional(),
	phone: z.string().trim().min(10).optional(),
	specialization: z.string().trim().min(2).optional(),
	experienceYears: z.number().int().min(0).optional(),
	bio: z.string().trim().max(2000).nullable().optional(),
	tagIds: z.array(z.string().uuid()).optional(),
	serviceIds: z.array(z.string().uuid()).optional()
})

export { createVetSchema, updateVetSchema }
