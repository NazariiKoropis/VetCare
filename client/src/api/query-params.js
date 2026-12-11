const isEmptyValue = (value) => {
	if (value === undefined || value === null) return true
	if (typeof value === 'number' && Number.isNaN(value)) return true
	if (typeof value === 'string' && value.trim() === '') return true
	return false
}

const normalizeParamValue = (value) => {
	if (typeof value === 'string') {
		return value.trim()
	}

	if (Array.isArray(value)) {
		return value
			.filter((item) => !isEmptyValue(item))
			.map((item) => (typeof item === 'string' ? item.trim() : item))
	}

	return value
}

const cleanQueryParams = (params = {}) => {
	if (!params || typeof params !== 'object' || Array.isArray(params)) {
		return {}
	}

	const cleaned = {}
	const sortedKeys = Object.keys(params).sort()

	for (const key of sortedKeys) {
		const rawValue = params[key]

		if (isEmptyValue(rawValue)) {
			continue
		}

		const normalized = normalizeParamValue(rawValue)

		if (Array.isArray(normalized) && normalized.length === 0) {
			continue
		}

		cleaned[key] = normalized
	}

	return cleaned
}

export { cleanQueryParams }
