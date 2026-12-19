const PET_SPECIES_CODES = {
	CAT: 'cat',
	DOG: 'dog',
	RABBIT: 'rabbit',
	BIRD: 'bird',
	HAMSTER: 'hamster',
	GUINEA_PIG: 'guinea-pig',
	FERRET: 'ferret',
	TURTLE: 'turtle',
	REPTILE: 'reptile',
	FISH: 'fish',
	OTHER: 'other',
}

const toSvgDataUri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`

const createIconDataUri = (svgMarkup, accent = '#1E3F35') => {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgMarkup}</svg>`
	return toSvgDataUri(svg)
}

const createPatternDataUrl = (svgMarkup, color, opacity, strokeWidth) => {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none"><g stroke="${color}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(6 6) rotate(-8 12 12)">${svgMarkup}</g><g transform="translate(42 42) rotate(8 12 12)">${svgMarkup}</g></g></svg>`
	return `url("${toSvgDataUri(svg)}")`
}

const createCursorSvg = (svgMarkup, accent = '#1E3F35') =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="${accent}" stroke="#18221F" stroke-opacity="0.3" stroke-width="1"/><circle cx="16" cy="16" r="13.5" fill="${accent}" stroke="#FFFFFF" stroke-width="1.75"/><g transform="translate(5.8 5.8) scale(0.85)" stroke="#FFFFFF" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${svgMarkup}</g></svg>`

const buildSpeciesTheme = ({
	code,
	label,
	accent,
	svgMarkup,
	hasCursor = true,
}) => {
	const iconDataUri = createIconDataUri(svgMarkup, accent)
	const patternLightCss = createPatternDataUrl(svgMarkup, accent, '0.24', '1.9')
	const patternDarkCss = createPatternDataUrl(
		svgMarkup,
		'#EEF3F0',
		'0.14',
		'1.85'
	)
	const cursorPreviewDataUri = hasCursor
		? toSvgDataUri(createCursorSvg(svgMarkup, accent))
		: null
	const cursorCss = cursorPreviewDataUri
		? `url("${cursorPreviewDataUri}") 16 16, pointer`
		: null

	return {
		code,
		label,
		accent,
		iconDataUri,
		cursorPreviewDataUri,
		patternLightCss,
		patternDarkCss,
		cursorCss,
	}
}

const PET_SPECIES_THEMES = {
	[PET_SPECIES_CODES.CAT]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.CAT,
		label: 'Кіт',
		accent: '#1E3F35',
		// Official Lucide `cat` icon paths
		svgMarkup:
			'<path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17z"/>',
	}),

	[PET_SPECIES_CODES.DOG]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.DOG,
		label: 'Собака',
		accent: '#8B5E3C',
		// Official Lucide `dog` icon paths
		svgMarkup:
			'<path d="M11.25 16.25h1.5L12 17z"/><path d="M16 14v.5"/><path d="M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309"/><path d="M8 14v.5"/><path d="M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/>',
	}),

	[PET_SPECIES_CODES.RABBIT]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.RABBIT,
		label: 'Кролик',
		accent: '#A1624A',
		// Official Lucide `rabbit` icon paths
		svgMarkup:
			'<path d="M13 16a3 3 0 0 1 2.24 5"/><path d="M18 12h.01"/><path d="M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3"/><path d="M20 8.54V4a2 2 0 1 0-4 0v3"/><path d="M7.612 12.524a3 3 0 1 0-1.6 4.3"/>',
	}),

	[PET_SPECIES_CODES.BIRD]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.BIRD,
		label: 'Птах',
		accent: '#2B6E8C',
		// Official Lucide `bird` icon paths
		svgMarkup:
			'<path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/>',
	}),

	[PET_SPECIES_CODES.HAMSTER]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.HAMSTER,
		label: 'Хомʼяк',
		accent: '#B07240',
		// Lucide-style 24x24 chubby-cheeked hamster face
		svgMarkup:
			'<path d="M5.6 9.8a2.8 2.8 0 1 1 3.7-3.6"/><path d="M14.7 6.2a2.8 2.8 0 1 1 3.7 3.6"/><path d="M6 9.5C6 7 8.7 5.5 12 5.5S18 7 18 9.5c1.9 1.1 3 3 3 5.2 0 3.2-2.7 5.3-6.2 5.3-.9 0-1.9-.2-2.8-.6-.9.4-1.9.6-2.8.6C5.7 20 3 17.9 3 14.7c0-2.2 1.1-4.1 3-5.2Z"/><path d="M9 12.5v.5"/><path d="M15 12.5v.5"/><path d="M11.3 14.8h1.4L12 15.5z"/><path d="M10 16.8c.7.6 1.5.6 2 0 .5.6 1.3.6 2 0"/>',
	}),

	[PET_SPECIES_CODES.GUINEA_PIG]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.GUINEA_PIG,
		label: 'Морська свинка',
		accent: '#4F7A4D',
		// Lucide-style 24x24 plump side-profile guinea pig
		svgMarkup:
			'<path d="M19 19H6a3 3 0 0 1-3-3c0-4.4 3.6-8 8.5-8 2.2 0 4.2.7 5.7 2 2.2.6 3.8 2.6 3.8 5 0 2.2-1.8 4-2 4Z"/><path d="M15.2 9a2 2 0 1 1-2 3.2"/><path d="M17.5 13h.01"/><path d="M6.5 15.5a2.5 2.5 0 0 1 3 3.5"/><path d="M8 19v1.5"/><path d="M16 19v1.5"/>',
	}),

	[PET_SPECIES_CODES.FERRET]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.FERRET,
		label: 'Тхір',
		accent: '#59635F',
		// Lucide-style 24x24 ferret face with bandit mask
		svgMarkup:
			'<path d="M6.2 8.6a2.4 2.4 0 1 1 3.2-2.9A8.5 8.5 0 0 1 12 5.3c.9 0 1.8.1 2.6.4a2.4 2.4 0 1 1 3.2 2.9c1.3 1.4 2.2 3.2 2.2 5.1 0 3.6-3.6 6.3-8 6.3s-8-2.7-8-6.3c0-1.9.9-3.7 2.2-5.1Z"/><path d="M6.5 13.2c1.2-1.4 3.3-1.5 4.6-.2.5.5 1.3.5 1.8 0 1.3-1.3 3.4-1.2 4.6.2"/><path d="M8.8 13.5v.5"/><path d="M15.2 13.5v.5"/><path d="M11.25 16.5h1.5L12 17.3z"/>',
	}),

	[PET_SPECIES_CODES.TURTLE]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.TURTLE,
		label: 'Черепаха',
		accent: '#2F6F5E',
		// Official Lucide `turtle` icon paths
		svgMarkup:
			'<path d="m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4z"/><path d="M4.82 7.9 8 10"/><path d="M15.18 7.9 12 10"/><path d="M16.93 10H20a2 2 0 0 1 0 4H2"/>',
	}),

	[PET_SPECIES_CODES.REPTILE]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.REPTILE,
		label: 'Рептилія',
		accent: '#3F7653',
		// Official Lucide Lab `chameleon` icon paths
		svgMarkup:
			'<path d="M11 22c-5 0-9-4.5-9-10S6 2 11 2c2.2 0 4.2.9 5.7 2.3L19.3 2c3.1 3.1 3.5 7.9 1.3 11.4-.6.9-1.9.9-2.7.1l-1.2-1.2C15.2 10.9 13.2 10 11 10a6 6 0 0 0 0 12 4 4 0 0 0 0-8 2 2 0 0 0 0 4"/><path d="M14 7h.01"/><path d="M22 22a2 2 0 0 1-2-2v-6.1"/><path d="M8 10.8 6 10l1-2"/><circle cx="14.5" cy="7" r="3.5"/>',
	}),

	[PET_SPECIES_CODES.FISH]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.FISH,
		label: 'Риба',
		accent: '#2D6E96',
		// Official Lucide `fish` icon paths
		svgMarkup:
			'<path d="M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>',
	}),

	[PET_SPECIES_CODES.OTHER]: buildSpeciesTheme({
		code: PET_SPECIES_CODES.OTHER,
		label: 'Інше',
		accent: '#1E3F35',
		// Official Lucide `paw-print` icon paths
		svgMarkup:
			'<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>',
		hasCursor: false,
	}),
}

const DEFAULT_PET_SPECIES_THEME = PET_SPECIES_THEMES[PET_SPECIES_CODES.OTHER]

const resolveSpeciesCode = (speciesOrCode) => {
	const rawCode =
		typeof speciesOrCode === 'string'
			? speciesOrCode
			: typeof speciesOrCode === 'object' && speciesOrCode !== null
				? speciesOrCode.code
				: ''

	return String(rawCode || '')
		.trim()
		.toLowerCase()
}

const getPetSpeciesTheme = (speciesOrCode) => {
	const code = resolveSpeciesCode(speciesOrCode)
	return PET_SPECIES_THEMES[code] || DEFAULT_PET_SPECIES_THEME
}

const getPetSpeciesThemeProps = (
	speciesOrCode,
	{ enableCursor = false } = {}
) => {
	const theme = getPetSpeciesTheme(speciesOrCode)

	return {
		'data-species': theme.code,
		...(enableCursor && theme.cursorCss
			? { 'data-species-cursor': 'true' }
			: {}),
		style: {
			'--species-accent': theme.accent,
			'--species-pattern-light': theme.patternLightCss,
			'--species-pattern-dark': theme.patternDarkCss,
			...(theme.cursorCss ? { '--species-cursor': theme.cursorCss } : {}),
		},
	}
}

export {
	PET_SPECIES_CODES,
	PET_SPECIES_THEMES,
	DEFAULT_PET_SPECIES_THEME,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
}
