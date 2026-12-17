const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/

const isValidHexColor = (value) =>
	typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim())

const getHexBadgeStyle = (hexColor) => {
	if (!isValidHexColor(hexColor)) return undefined

	const normalized = hexColor.trim()

	return {
		backgroundColor: `color-mix(in srgb, ${normalized} 14%, transparent)`,
		borderColor: `color-mix(in srgb, ${normalized} 30%, transparent)`,
		color: `color-mix(in srgb, ${normalized} 58%, var(--text-primary))`,
	}
}

export { HEX_COLOR_REGEX, isValidHexColor, getHexBadgeStyle }
