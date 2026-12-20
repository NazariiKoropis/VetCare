// External libraries
import { z } from 'zod'

// State & schemas
import {
	emailField,
	normalizeEmptyToNull,
	optionalPastDateField,
	passwordField,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { GENDER_VALUES } from '@constants/pets.js'
import { ROLES } from '@constants/roles.js'

const ROLE_VALUES = [ROLES.CLIENT, ROLES.VET, ROLES.ADMIN]

const createUserSchema = z
	.object({
		email: emailField,
		password: passwordField,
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
		phone: z.preprocess(
			normalizeEmptyToNull,
			z
				.string()
				.trim()
				.min(10, { message: 'Номер телефону має містити щонайменше 10 символів' })
				.max(20, { message: 'Номер телефону не може перевищувати 20 символів' })
				.nullable()
				.optional()
		),
		gender: z.preprocess(
			normalizeEmptyToNull,
			z
				.enum(GENDER_VALUES, { message: 'Оберіть коректне значення статі' })
				.nullable()
				.optional()
		),
		birthDate: optionalPastDateField('Дата народження'),
		role: z.enum(ROLE_VALUES, { message: 'Оберіть коректну роль' }),
		specialization: z.preprocess(
			normalizeEmptyToNull,
			z
				.string()
				.trim()
				.max(100, { message: 'Спеціалізація не може перевищувати 100 символів' })
				.nullable()
				.optional()
		),
	})
	.superRefine((data, ctx) => {
		if (data.role === ROLES.VET) {
			if (!data.specialization || data.specialization.length < 2) {
				ctx.addIssue({
					code: 'custom',
					path: ['specialization'],
					message: 'Для ветеринара вкажіть спеціалізацію (від 2 символів)',
				})
			}
		}
	})

const updateUserRoleSchema = z
	.object({
		role: z.enum(ROLE_VALUES, { message: 'Оберіть коректну роль' }),
		specialization: z.preprocess(
			normalizeEmptyToNull,
			z
				.string()
				.trim()
				.max(100, { message: 'Спеціалізація не може перевищувати 100 символів' })
				.nullable()
				.optional()
		),
	})
	.superRefine((data, ctx) => {
		if (data.role === ROLES.VET) {
			if (!data.specialization || data.specialization.length < 2) {
				ctx.addIssue({
					code: 'custom',
					path: ['specialization'],
					message: 'Для переведення у роль ветеринара вкажіть спеціалізацію',
				})
			}
		}
	})

export { ROLE_VALUES, createUserSchema, updateUserRoleSchema }