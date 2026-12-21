import { z } from 'zod'
import { AppointmentStatus } from '@prisma/client'
import { isTodayOrFuture } from '#utils/date-time.js'
import {
	uuidField,
	timeField,
	dateStringField,
	searchField,
	createListQuerySchema
} from '#validations/common.validation.js'

const appointmentStatusEnum = z.enum(AppointmentStatus, {
	message: 'Invalid appointment status (must be PENDING, CONFIRMED, COMPLETED, or CANCELLED)'
})

const availableSlotsQuerySchema = z.object({
	vetId: uuidField('Veterinarian ID'),
	serviceId: uuidField('Service ID'),
	date: dateStringField
})

const appointmentsQuerySchema = createListQuerySchema({
	sortFields: ['date', 'status'],
	filters: {
		search: searchField,
		date: dateStringField.optional(),
		from: dateStringField.optional(),
		to: dateStringField.optional(),
		status: appointmentStatusEnum.optional(),
		vetId: uuidField('Veterinarian ID').optional(),
		petId: uuidField('Pet ID').optional(),
		serviceId: uuidField('Service ID').optional()
	}
}).refine((data) => !data.from || !data.to || data.from <= data.to, {
	message: '"from" date must not be later than "to" date',
	path: ['to']
})

const createSchema = z.object({
	petId: uuidField('Pet ID'),
	vetId: uuidField('Veterinarian ID'),
	serviceId: uuidField('Service ID'),

	date: dateStringField.refine(isTodayOrFuture, 'Appointment date cannot be in the past'),

	startTime: timeField('Start time'),

	notes: z
		.string()
		.trim()
		.max(1000, 'Notes must not exceed 1000 characters')
		.nullable()
		.optional()
})

const updateStatusSchema = z.object({
	status: appointmentStatusEnum
})

export {
	availableSlotsQuerySchema,
	appointmentsQuerySchema,
	createSchema,
	updateStatusSchema
}
