// External libraries
import { z } from 'zod'

// State & schemas
import {
	emailField,
	normalizeEmptyToNull,
	optionalPastDateField,
	optionalTextField,
	passwordField,
	uuidField,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { PET_GENDER } from '@constants/pets.js'

const USER_GENDER_VALUES = [
	PET_GENDER.MALE,
	PET_GENDER.FEMALE,
	PET_GENDER.OTHER,
]

const baseVetFields = {
	firstName: z
		.string({ message: 'Імʼя є обовʼязковим' })
		.trim()
		.min(2, { message: 'Імʼя має містити щонайменше 2 символи' })
		.max(50, { message: 'Імʼя не може перевищувати 50 символів' }),

	lastName: z
		.string({ message: 'Прізвище є обовʼязковим' })
		.trim()
		.min(2, { message: 'Прізвище має містити щонайменше 2 символи' })
		.max(50, { message: 'Прізвище не може перевищувати 50 символів' }),

	phone: z
		.string({ message: 'Номер телефону є обовʼязковим' })
		.trim()
		.min(10, { message: 'Номер телефону має містити щонайменше 10 символів' })
		.max(20, { message: 'Номер телефону не може перевищувати 20 символів' }),

	gender: z.preprocess(
		normalizeEmptyToNull,
		z
			.enum(USER_GENDER_VALUES, {
				message: 'Оберіть коректне значення статі',
			})
			.nullable()
			.optional()
	),

	birthDate: optionalPastDateField('Дата народження'),

	specialization: z
		.string({ message: 'Спеціалізація є обовʼязковою' })
		.trim()
		.min(2, { message: 'Спеціалізація має містити щонайменше 2 символи' })
		.max(100, { message: 'Спеціалізація не може перевищувати 100 символів' }),

	hireDate: optionalPastDateField('Дата початку роботи'),

	bio: optionalTextField({
		maxLength: 2000,
		label: 'Біографія та досвід',
	}),

	tagIds: z.array(uuidField('Тег')).optional(),

	serviceIds: z.array(uuidField('Послуга')).optional(),
}

const createVetSchema = z.object({
	email: emailField,
	password: passwordField,
	...baseVetFields,
	tagIds: baseVetFields.tagIds.default([]),
	serviceIds: baseVetFields.serviceIds.default([]),
})

const updateVetSchema = z.object(baseVetFields).partial()

export { baseVetFields, createVetSchema, updateVetSchema }
