// External libraries
import { z } from 'zod'

const SPECIES_CODE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const basePetSpeciesFields = {
	code: z
		.string({ message: 'Код виду є обовʼязковим' })
		.trim()
		.toLowerCase()
		.min(2, { message: 'Код виду має містити щонайменше 2 символи' })
		.max(40, { message: 'Код виду не може перевищувати 40 символів' })
		.regex(SPECIES_CODE_REGEX, {
			message:
				'Код виду має містити лише латинські літери в нижньому регістрі, цифри та дефіс',
		}),

	name: z
		.string({ message: 'Назва виду є обовʼязковою' })
		.trim()
		.min(2, { message: 'Назва виду має містити щонайменше 2 символи' })
		.max(50, { message: 'Назва виду не може перевищувати 50 символів' }),
}

const createPetSpeciesSchema = z.object(basePetSpeciesFields)

const updatePetSpeciesSchema = createPetSpeciesSchema.partial()

export {
	SPECIES_CODE_REGEX,
	basePetSpeciesFields,
	createPetSpeciesSchema,
	updatePetSpeciesSchema,
}
