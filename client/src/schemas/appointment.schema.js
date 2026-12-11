// External libraries
import { z } from 'zod'

// State & schemas
import {
	futureOrTodayDateField,
	optionalTextField,
	timeField,
	uuidField,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { APPOINTMENT_STATUS } from '@constants/appointments.js'

const APPOINTMENT_STATUS_VALUES = [
	APPOINTMENT_STATUS.PENDING,
	APPOINTMENT_STATUS.CONFIRMED,
	APPOINTMENT_STATUS.COMPLETED,
	APPOINTMENT_STATUS.CANCELLED,
]

const createAppointmentSchema = z.object({
	serviceId: uuidField('Послуга'),
	vetId: uuidField('Ветеринар'),
	date: futureOrTodayDateField('Дата прийому'),
	startTime: timeField('Час початку прийому'),
	petId: uuidField('Тварина'),
	notes: optionalTextField({
		maxLength: 1000,
		label: 'Примітки до запису',
	}),
})

const updateAppointmentStatusSchema = z.object({
	status: z.enum(APPOINTMENT_STATUS_VALUES, {
		message: 'Оберіть коректний статус прийому',
	}),
})

export { createAppointmentSchema, updateAppointmentStatusSchema }
