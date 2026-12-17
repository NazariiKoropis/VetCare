// External libraries
import { z } from 'zod'

// State & schemas
import {
	HEX_COLOR_REGEX,
	normalizeEmptyToUndefined,
} from '@schemas/common.schema.js'

const baseServiceCategoryFields = {
	name: z
		.string({ message: 'Назва категорії є обовʼязковою' })
		.trim()
		.min(2, { message: 'Назва категорії має містити щонайменше 2 символи' })
		.max(50, { message: 'Назва категорії не може перевищувати 50 символів' }),

	color: z.preprocess(
		normalizeEmptyToUndefined,
		z
			.string({ message: 'Колір має бути текстовим рядком' })
			.trim()
			.regex(HEX_COLOR_REGEX, {
				message: 'Колір має бути у HEX-форматі #RRGGBB (наприклад, #1E3F35)',
			})
			.optional()
	),
}

const createServiceCategorySchema = z.object(baseServiceCategoryFields)

const updateServiceCategorySchema = z.object(baseServiceCategoryFields).partial()

export {
	baseServiceCategoryFields,
	createServiceCategorySchema,
	updateServiceCategorySchema,
}
