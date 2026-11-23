import { z } from 'zod'
import { Gender } from '@prisma/client'
import { searchField, createListQuerySchema } from '#validations/common.validation.js'

const basePetFields = {
	name: z
		.string({ message: 'Name is required' })
		.trim()
		.min(2, 'The name must contain at least 2 characters')
		.max(50, 'The name must not exceed 50 characters'),

	species: z
		.string({ message: 'Species is required' })
		.trim()
		.min(2, 'Species must contain at least 2 characters')
		.max(50, 'Species must not exceed 50 characters'),

	breed: z
		.string()
		.trim()
		.max(50, 'Breed must not exceed 50 characters')
		.nullable()
		.optional()
		.or(z.literal(''))
		.transform((val) => val || undefined),

	gender: z.enum(Gender, {
		message: 'Invalid gender value (must be MALE, FEMALE, or OTHER)'
	}),

	birthDate: z.coerce
		.date({ message: 'Invalid date format' })
		.refine((date) => date <= new Date(), 'Birth date cannot be in the future')
		.nullable()
		.optional(),

	weight: z
		.number({ message: 'Weight must be a number' })
		.positive('Weight must be greater than 0')
		.max(1000, 'Weight must not exceed 1000 kg')
		.nullable()
		.optional(),

	microchipNumber: z
		.string()
		.trim()
		.min(5, 'Microchip number is too short')
		.max(30, 'Microchip number must not exceed 30 characters')
		.nullable()
		.optional()
		.or(z.literal(''))
		.transform((val) => val || undefined),

	additionalData: z
		.string()
		.trim()
		.max(1000, 'Additional data must not exceed 1000 characters')
		.nullable()
		.optional()
		.or(z.literal(''))
		.transform((val) => val || undefined)
}

const createSchema = z.object(basePetFields)

const updateSchema = z.object(basePetFields).partial()

const petsQuerySchema = createListQuerySchema({
	sortFields: ['name', 'birthDate', 'weight'],
	filters: {
		search: searchField,
		species: z.string().trim().min(1).max(50).optional(),
		gender: z
			.enum(Gender, {
				message: 'Invalid gender value (must be MALE, FEMALE, or OTHER)'
			})
			.optional()
	}
})

export { createSchema, updateSchema, petsQuerySchema }
