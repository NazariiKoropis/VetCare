// External libraries
import { z } from 'zod'

// Constants, config & utils
import { env } from '@config/env.js'
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_MB } from '@constants/files.js'

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/

const isValidCalendarDate = (dateStr) => {
	if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) return false

	const [year, month, day] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(year, month - 1, day))

	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	)
}

const timeToMinutes = (timeStr) => {
	const [hours, minutes] = String(timeStr).split(':').map(Number)
	return hours * 60 + minutes
}

const getClinicTodayDate = (now = new Date()) => {
	const targetTimeZone = env.clinicTimezone || 'Europe/Kyiv'

	try {
		return new Intl.DateTimeFormat('en-CA', {
			timeZone: targetTimeZone,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		}).format(now)
	} catch {
		return new Intl.DateTimeFormat('en-CA', {
			timeZone: 'Europe/Kyiv',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		}).format(now)
	}
}

const isTodayOrFutureDate = (dateStr) => dateStr >= getClinicTodayDate()

const isTodayOrPastDate = (dateStr) => dateStr <= getClinicTodayDate()

const normalizeEmptyToNull = (value) => {
	if (value === undefined || value === null) return null
	if (typeof value === 'string' && value.trim() === '') return null
	return value
}

const normalizeEmptyToUndefined = (value) => {
	if (value === undefined || value === null) return undefined
	if (typeof value === 'string' && value.trim() === '') return undefined
	return value
}

const preprocessRequiredNumber = (value) => {
	if (value === '' || value === null || value === undefined) return undefined
	if (typeof value === 'string') {
		const normalized = value.trim().replace(',', '.')
		return normalized === '' ? undefined : Number(normalized)
	}
	return value
}

const preprocessOptionalNumber = (value) => {
	if (value === '' || value === null || value === undefined) return null
	if (typeof value === 'string') {
		const normalized = value.trim().replace(',', '.')
		return normalized === '' ? null : Number(normalized)
	}
	return value
}

const uuidField = (label = 'Ідентифікатор') =>
	z
		.string({ message: `Поле «${label}» є обовʼязковим` })
		.trim()
		.min(1, { message: `Оберіть значення для поля «${label}»` })
		.uuid({ message: `Некоректний формат ідентифікатора (${label})` })

const optionalUuidField = (label = 'Ідентифікатор') =>
	z.preprocess(
		normalizeEmptyToNull,
		z
			.string({ message: `Некоректне значення поля «${label}»` })
			.trim()
			.uuid({ message: `Некоректний формат ідентифікатора (${label})` })
			.nullable()
			.optional()
	)

const emailField = z
	.string({ message: 'Електронна пошта є обовʼязковою' })
	.trim()
	.min(1, { message: 'Введіть електронну пошту' })
	.toLowerCase()
	.email({ message: 'Некоректний формат електронної пошти' })

const passwordField = z
	.string({ message: 'Пароль є обовʼязковим' })
	.min(6, { message: 'Пароль має містити щонайменше 6 символів' })
	.max(128, { message: 'Пароль не може перевищувати 128 символів' })

const dateField = (label = 'Дата') =>
	z
		.string({ message: `${label} є обовʼязковою` })
		.trim()
		.min(1, { message: `Вкажіть дату (${label.toLowerCase()})` })
		.regex(DATE_REGEX, {
			message: `${label} має бути у форматі РРРР-ММ-ДД`,
		})
		.refine(isValidCalendarDate, {
			message: `Вказано неіснуючу календарну дату`,
		})

const futureOrTodayDateField = (label = 'Дата') =>
	dateField(label).refine(isTodayOrFutureDate, {
		message: `${label} не може бути в минулому`,
	})

const optionalPastDateField = (label = 'Дата') =>
	z.preprocess(
		normalizeEmptyToNull,
		dateField(label)
			.refine(isTodayOrPastDate, {
				message: `${label} не може бути в майбутньому`,
			})
			.nullable()
			.optional()
	)

const timeField = (label = 'Час') =>
	z
		.string({ message: `${label} є обовʼязковим` })
		.trim()
		.min(1, { message: `Вкажіть час (${label.toLowerCase()})` })
		.regex(TIME_REGEX, {
			message: `${label} має бути у форматі ГГ:ХХ (00:00–23:59)`,
		})

const optionalTimeField = (label = 'Час') =>
	z.preprocess(
		normalizeEmptyToNull,
		timeField(label).nullable().optional()
	)

const optionalTextField = ({
	maxLength = 1000,
	minLength = 0,
	label = 'Поле',
	nullable = true,
} = {}) => {
	let baseString = z
		.string({ message: `${label} має бути текстовим рядком` })
		.trim()

	if (minLength > 0) {
		baseString = baseString.min(minLength, {
			message: `${label} має містити щонайменше ${minLength} символів`,
		})
	}

	baseString = baseString.max(maxLength, {
		message: `${label} не може перевищувати ${maxLength} символів`,
	})

	if (!nullable) {
		return z.preprocess(normalizeEmptyToUndefined, baseString.optional())
	}

	return z.preprocess(normalizeEmptyToNull, baseString.nullable().optional())
}

const validateFileList = (
	files,
	{
		allowedMimeTypes = IMAGE_MIME_TYPES,
		maxSizeMb = MAX_IMAGE_SIZE_MB,
		maxFiles = 1,
		required = false,
	} = {}
) => {
	const normalizedFiles = !files
		? []
		: Array.isArray(files)
			? files
			: typeof FileList !== 'undefined' && files instanceof FileList
				? Array.from(files)
				: [files]

	if (required && normalizedFiles.length === 0) {
		return {
			isValid: false,
			error: 'Оберіть файл для завантаження',
			files: [],
		}
	}

	if (normalizedFiles.length === 0) {
		return {
			isValid: true,
			error: null,
			files: [],
		}
	}

	if (normalizedFiles.length > maxFiles) {
		return {
			isValid: false,
			error:
				maxFiles === 1
					? 'Можна завантажити лише 1 файл'
					: `Максимальна кількість файлів — ${maxFiles}`,
			files: normalizedFiles,
		}
	}

	const maxSizeBytes = maxSizeMb * 1024 * 1024

	for (const file of normalizedFiles) {
		if (
			Array.isArray(allowedMimeTypes) &&
			allowedMimeTypes.length > 0 &&
			!allowedMimeTypes.includes(file?.type)
		) {
			return {
				isValid: false,
				error: `Непідтримуваний формат файлу «${file?.name || ''}»`,
				files: normalizedFiles,
			}
		}

		if (typeof file?.size === 'number' && file.size > maxSizeBytes) {
			return {
				isValid: false,
				error: `Файл «${file?.name || ''}» перевищує максимальний розмір ${maxSizeMb} МБ`,
				files: normalizedFiles,
			}
		}
	}

	return {
		isValid: true,
		error: null,
		files: normalizedFiles,
	}
}

export {
	DATE_REGEX,
	TIME_REGEX,
	HEX_COLOR_REGEX,
	isValidCalendarDate,
	timeToMinutes,
	getClinicTodayDate,
	isTodayOrFutureDate,
	isTodayOrPastDate,
	normalizeEmptyToNull,
	normalizeEmptyToUndefined,
	preprocessRequiredNumber,
	preprocessOptionalNumber,
	uuidField,
	optionalUuidField,
	emailField,
	passwordField,
	dateField,
	futureOrTodayDateField,
	optionalPastDateField,
	timeField,
	optionalTimeField,
	optionalTextField,
	validateFileList,
}
