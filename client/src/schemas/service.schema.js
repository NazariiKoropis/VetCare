// External libraries
import { z } from 'zod'

// State & schemas
import {
	optionalTextField,
	preprocessRequiredNumber,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { SLOT_STEP_MINUTES } from '@constants/appointments.js'

const baseServiceFields = {
	title: z
		.string({ message: 'Назва послуги є обовʼязковою' })
		.trim()
		.min(2, { message: 'Назва послуги має містити щонайменше 2 символи' })
		.max(100, { message: 'Назва послуги не може перевищувати 100 символів' }),

	description: optionalTextField({
		maxLength: 1000,
		label: 'Опис послуги',
	}),

	price: z.preprocess(
		preprocessRequiredNumber,
		z
			.number({ message: 'Вкажіть коректну ціну послуги' })
			.positive({ message: 'Ціна послуги має бути більшою за 0 ₴' })
	),

	durationMinutes: z.preprocess(
		preprocessRequiredNumber,
		z
			.number({ message: 'Вкажіть тривалість послуги' })
			.int({ message: 'Тривалість має бути цілим числом хвилин' })
			.min(SLOT_STEP_MINUTES, {
				message: `Мінімальна тривалість послуги — ${SLOT_STEP_MINUTES} хвилин`,
			})
			.max(240, {
				message: 'Тривалість послуги не може перевищувати 240 хвилин',
			})
			.refine((val) => val % SLOT_STEP_MINUTES === 0, {
				message: `Тривалість має бути кратною ${SLOT_STEP_MINUTES} хвилинам`,
			})
	),

	category: z
		.string({ message: 'Категорія послуги є обовʼязковою' })
		.trim()
		.min(2, { message: 'Категорія має містити щонайменше 2 символи' })
		.max(50, { message: 'Категорія не може перевищувати 50 символів' }),
}

const createServiceSchema = z.object({
	...baseServiceFields,
	durationMinutes: z.preprocess(
		(val) =>
			val === '' || val === null || val === undefined
				? 30
				: preprocessRequiredNumber(val),
		baseServiceFields.durationMinutes
	),
})

const updateServiceSchema = z.object(baseServiceFields).partial()

export { baseServiceFields, createServiceSchema, updateServiceSchema }
