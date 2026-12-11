// External libraries
import { z } from 'zod'

// State & schemas
import {
	optionalTextField,
	optionalUuidField,
	preprocessRequiredNumber,
	uuidField,
} from '@schemas/common.schema.js'

const serviceIdsField = z
	.array(uuidField('Послуга'))
	.transform((ids) => [...new Set(ids)])

const baseReviewFields = {
	rating: z.preprocess(
		preprocessRequiredNumber,
		z
			.number({ message: 'Оберіть оцінку від 1 до 5' })
			.int({ message: 'Оцінка має бути цілим числом' })
			.min(1, { message: 'Мінімальна оцінка — 1 зірка' })
			.max(5, { message: 'Максимальна оцінка — 5 зірок' })
	),

	title: optionalTextField({
		minLength: 2,
		maxLength: 120,
		label: 'Заголовок відгуку',
	}),

	comment: optionalTextField({
		maxLength: 2000,
		label: 'Текст відгуку',
	}),
}

const createReviewSchema = z
	.object({
		vetId: optionalUuidField('Ветеринар'),
		appointmentId: optionalUuidField('Прийом'),
		...baseReviewFields,
		serviceIds: serviceIdsField.optional().default([]),
	})
	.refine((data) => Boolean(data.vetId || data.appointmentId), {
		message: 'Необхідно вказати ветеринара або завершений прийом',
		path: ['vetId'],
	})

const updateReviewSchema = z
	.object({
		...baseReviewFields,
		serviceIds: serviceIdsField.optional(),
	})
	.partial()

export { baseReviewFields, createReviewSchema, updateReviewSchema }
