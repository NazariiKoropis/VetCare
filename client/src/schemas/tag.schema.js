// External libraries
import { z } from 'zod'

// State & schemas
import {
	HEX_COLOR_REGEX,
	normalizeEmptyToUndefined,
} from '@schemas/common.schema.js'

const baseTagFields = {
	name: z
		.string({ message: 'Назва тегу є обовʼязковою' })
		.trim()
		.min(2, { message: 'Назва тегу має містити щонайменше 2 символи' })
		.max(50, { message: 'Назва тегу не може перевищувати 50 символів' }),

	color: z.preprocess(
		normalizeEmptyToUndefined,
		z
			.string({ message: 'Колір має бути текстовим рядком' })
			.trim()
			.regex(HEX_COLOR_REGEX, {
				message: 'Колір має бути у HEX-форматі #RRGGBB (наприклад, #3B82F6)',
			})
			.optional()
	),
}

const createTagSchema = z.object(baseTagFields)

const updateTagSchema = z.object(baseTagFields).partial()

export { baseTagFields, createTagSchema, updateTagSchema }
