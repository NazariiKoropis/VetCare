// External libraries
import { z } from 'zod'

// State & schemas
import {
	emailField,
	normalizeEmptyToNull,
	optionalPastDateField,
	optionalTextField,
	passwordField,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { PET_GENDER } from '@constants/pets.js'

const USER_GENDER_VALUES = [
	PET_GENDER.MALE,
	PET_GENDER.FEMALE,
	PET_GENDER.OTHER,
]

const profileFields = {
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

	phone: optionalTextField({
		minLength: 10,
		maxLength: 20,
		label: 'Номер телефону',
	}),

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
}

const loginSchema = z.object({
	email: emailField,
	password: z
		.string({ message: 'Пароль є обовʼязковим' })
		.min(1, { message: 'Введіть пароль' }),
})

const registerSchema = z
	.object({
		...profileFields,
		email: emailField,
		password: passwordField,
		confirmPassword: z
			.string({ message: 'Підтвердження пароля є обовʼязковим' })
			.min(1, { message: 'Підтвердіть пароль' }),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: 'Паролі не збігаються',
		path: ['confirmPassword'],
	})

const updateProfileSchema = z
	.object(profileFields)
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: 'Вкажіть хоча б одне поле для оновлення профілю',
	})

const changePasswordSchema = z
	.object({
		currentPassword: z
			.string({ message: 'Поточний пароль є обовʼязковим' })
			.min(1, { message: 'Введіть поточний пароль' }),
		newPassword: passwordField,
		confirmPassword: z
			.string({ message: 'Підтвердження нового пароля є обовʼязковим' })
			.min(1, { message: 'Підтвердіть новий пароль' }),
	})
	.refine((data) => data.currentPassword !== data.newPassword, {
		message: 'Новий пароль має відрізнятися від поточного',
		path: ['newPassword'],
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: 'Паролі не збігаються',
		path: ['confirmPassword'],
	})

export {
	profileFields,
	loginSchema,
	registerSchema,
	updateProfileSchema,
	changePasswordSchema,
}
