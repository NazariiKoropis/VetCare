import { z } from 'zod'
import {
	uuidField,
	dateStringField,
	searchField,
	createListQuerySchema
} from '#validations/common.validation.js'

const textFields = {
	diagnosis: z
		.string({ message: 'Diagnosis is required' })
		.trim()
		.min(2, 'Diagnosis must be at least 2 characters')
		.max(1000, 'Diagnosis must not exceed 1000 characters'),
	anamnesis: z
		.string({ message: 'Anamnesis must be a string' })
		.trim()
		.max(3000, 'Anamnesis must not exceed 3000 characters')
		.nullable()
		.optional(),
	treatmentPlan: z
		.string({ message: 'Treatment plan must be a string' })
		.trim()
		.max(3000, 'Treatment plan must not exceed 3000 characters')
		.nullable()
		.optional(),
	prescription: z
		.string({ message: 'Prescription must be a string' })
		.trim()
		.max(2000, 'Prescription must not exceed 2000 characters')
		.nullable()
		.optional()
}

const createSchema = z.object({
	appointmentId: uuidField('Appointment ID'),
	...textFields
})

const updateSchema = z
	.object(textFields)
	.partial()
	.extend({
		removeAttachments: z
			.array(z.string().trim().min(1, 'Attachment path cannot be empty'))
			.optional()
	})

const medicalRecordsQuerySchema = createListQuerySchema({
	sortFields: ['date', 'diagnosis'],
	filters: {
		petId: uuidField('Pet ID').optional(),
		vetId: uuidField('Veterinarian ID').optional(),
		from: dateStringField.optional(),
		to: dateStringField.optional(),
		search: searchField
	}
}).refine((data) => !data.from || !data.to || data.from <= data.to, {
	message: '"from" date must not be later than "to" date',
	path: ['to']
})

const attachmentParamsSchema = z.object({
	filename: z
		.string({ message: 'Filename is required' })
		.trim()
		.min(1, 'Filename cannot be empty')
		.max(255, 'Filename must not exceed 255 characters')
		.regex(/^[a-zA-Z0-9._-]+$/, 'Invalid filename format')
})

export {
	createSchema,
	updateSchema,
	medicalRecordsQuerySchema,
	attachmentParamsSchema
}
