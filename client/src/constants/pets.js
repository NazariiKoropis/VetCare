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

const HUMAN_GENDER_LABELS = {
	[PET_GENDER.MALE]: 'Чоловіча',
	[PET_GENDER.FEMALE]: 'Жіноча',
	[PET_GENDER.OTHER]: 'Інша',
}

const HUMAN_GENDER_OPTIONS = GENDER_VALUES.map((value) => ({
	value,
	label: HUMAN_GENDER_LABELS[value] || value,
}))

export {
	GENDER,
	GENDER_VALUES,
	PET_GENDER,
	PET_GENDER_LABELS,
	HUMAN_GENDER_LABELS,
	HUMAN_GENDER_OPTIONS,
}

export {
	PET_SPECIES_CODES,
	PET_SPECIES_THEMES,
	DEFAULT_PET_SPECIES_THEME,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
} from '@constants/pet-species-themes.js'
