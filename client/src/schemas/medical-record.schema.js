// External libraries
import { z } from 'zod'

// State & schemas
import { optionalTextField, uuidField } from '@schemas/common.schema.js'

const baseMedicalRecordFields = {
	diagnosis: z
		.string({ message: 'Діагноз є обовʼязковим' })
		.trim()
		.min(2, { message: 'Діагноз має містити щонайменше 2 символи' })
		.max(1000, { message: 'Діагноз не може перевищувати 1000 символів' }),

	anamnesis: optionalTextField({
		maxLength: 3000,
		label: 'Анамнез',
	}),

	treatmentPlan: optionalTextField({
		maxLength: 3000,
		label: 'План лікування',
	}),

	prescription: optionalTextField({
		maxLength: 2000,
		label: 'Призначення та рецепти',
	}),
}

const createMedicalRecordSchema = z.object({
	appointmentId: uuidField('Прийом'),
	...baseMedicalRecordFields,
})

const updateMedicalRecordSchema = z
	.object(baseMedicalRecordFields)
	.partial()
	.extend({
		removeAttachments: z
			.array(
				z
					.string({ message: 'Некоректний шлях до вкладення' })
					.trim()
					.min(1, { message: 'Шлях до вкладення не може бути порожнім' })
			)
			.optional(),
	})

export {
	baseMedicalRecordFields,
	createMedicalRecordSchema,
	updateMedicalRecordSchema,
}
