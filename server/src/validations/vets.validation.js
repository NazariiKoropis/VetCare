import { z } from 'zod'
import { Gender } from '@prisma/client'
import {
	uuidField,
	searchField,
	createListQuerySchema
} from '#validations/common.validation.js'

const baseVetFields = {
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
		.string({ message: 'Phone number is required' })
		.trim()
		.min(10, 'Phone number must contain at least 10 characters')
		.max(20, 'Phone number must not exceed 20 characters'),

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

	specialization: z
		.string({ message: 'Specialization is required' })
		.trim()
		.min(2, 'Specialization must contain at least 2 characters')
		.max(100, 'Specialization must not exceed 100 characters'),

	hireDate: z.coerce
		.date({ message: 'Invalid hire date format' })
		.refine((date) => date <= new Date(), 'Hire date cannot be in the future')
		.nullable()
		.optional(),

	bio: z
		.string()
		.trim()
		.max(2000, 'Bio cannot exceed 2000 characters')
		.nullable()
		.optional(),

	tagIds: z
		.array(uuidField('Tag ID'))
		.optional(),

	serviceIds: z
		.array(uuidField('Service ID'))
		.optional()
}

const createSchema = z.object({
	email: z
		.string({ message: 'Email is required' })
		.trim()
		.toLowerCase()
		.email('Invalid email address'),

	password: z
		.string({ message: 'Password is required' })
		.min(6, 'Password must be at least 6 characters long')
		.max(128, 'Password cannot exceed 128 characters'),

	...baseVetFields,
	tagIds: baseVetFields.tagIds.default([]),
	serviceIds: baseVetFields.serviceIds.default([])
})

const updateSchema = z.object(baseVetFields).partial()

const tagIdsQueryField = z.preprocess((val) => {
	if (val === undefined || val === null || val === '') return undefined
	const rawList = Array.isArray(val) ? val : [val]
	const normalized = rawList
		.flatMap((item) => String(item).split(','))
		.map((item) => item.trim())
		.filter(Boolean)
	return normalized.length > 0 ? [...new Set(normalized)] : undefined
}, z.array(uuidField('Tag ID')).optional())

const vetsQuerySchema = createListQuerySchema({
	sortFields: ['lastName', 'rating', 'hireDate'],
	filters: {
		search: searchField,
		tagId: uuidField('Tag ID').optional(),
		tagIds: tagIdsQueryField,
		serviceId: uuidField('Service ID').optional(),
		minRating: z.coerce
			.number({ message: 'Minimum rating must be a number' })
			.min(0, 'Minimum rating must be at least 0')
			.max(5, 'Minimum rating must not exceed 5')
			.optional()
	}
})

export { createSchema, updateSchema, vetsQuerySchema }
