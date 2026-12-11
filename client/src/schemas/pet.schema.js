// External libraries
import { z } from 'zod'

// State & schemas
import {
	optionalPastDateField,
	optionalTextField,
	preprocessOptionalNumber,
} from '@schemas/common.schema.js'

// Constants, config & utils
import { PET_GENDER } from '@constants/pets.js'

const PET_GENDER_VALUES = [
	PET_GENDER.MALE,
	PET_GENDER.FEMALE,
	PET_GENDER.OTHER,
]

const basePetFields = {
	name: z
		.string({ message: 'Кличка тварини є обовʼязковою' })
		.trim()
		.min(2, { message: 'Кличка має містити щонайменше 2 символи' })
		.max(50, { message: 'Кличка не може перевищувати 50 символів' }),

	species: z
		.string({ message: 'Вид тварини є обовʼязковим' })
		.trim()
		.min(2, { message: 'Вид тварини має містити щонайменше 2 символи' })
		.max(50, { message: 'Вид тварини не може перевищувати 50 символів' }),

	breed: optionalTextField({
		maxLength: 50,
		label: 'Порода',
	}),

	gender: z.enum(PET_GENDER_VALUES, {
		message: 'Оберіть стать тварини',
	}),

	birthDate: optionalPastDateField('Дата народження'),

	weight: z.preprocess(
		preprocessOptionalNumber,
		z
			.number({ message: 'Вага має бути числом' })
			.positive({ message: 'Вага має бути більшою за 0 кг' })
			.max(1000, { message: 'Вага не може перевищувати 1000 кг' })
			.nullable()
			.optional()
	),

	microchipNumber: optionalTextField({
		minLength: 5,
		maxLength: 30,
		label: 'Номер мікрочіпа',
	}),

	additionalData: optionalTextField({
		maxLength: 1000,
		label: 'Додаткова інформація',
	}),
}

const createPetSchema = z.object(basePetFields)

const updatePetSchema = z.object(basePetFields).partial()

export { basePetFields, createPetSchema, updatePetSchema }
