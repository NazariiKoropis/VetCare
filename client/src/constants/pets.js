const PET_GENDER = {
	MALE: 'MALE',
	FEMALE: 'FEMALE',
	OTHER: 'OTHER',
}

const GENDER = PET_GENDER

const GENDER_VALUES = Object.values(PET_GENDER)

const PET_GENDER_LABELS = {
	[PET_GENDER.MALE]: 'Самець',
	[PET_GENDER.FEMALE]: 'Самка',
	[PET_GENDER.OTHER]: 'Не вказано',
}

export { GENDER, GENDER_VALUES, PET_GENDER, PET_GENDER_LABELS }

export {
	PET_SPECIES_CODES,
	PET_SPECIES_THEMES,
	DEFAULT_PET_SPECIES_THEME,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
} from '@constants/pet-species-themes.js'
