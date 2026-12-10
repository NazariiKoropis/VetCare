const getErrorMessage = (error, fallback = 'Сталася непередбачена помилка') => {
	const responseData = error?.response?.data

	if (responseData && typeof responseData.message === 'string' && responseData.message.trim()) {
		return responseData.message.trim()
	}

	if (typeof error?.message === 'string' && error.message.trim()) {
		return error.message.trim()
	}

	return fallback
}

const applyServerFieldErrors = (error, setError) => {

	const fieldErrors = error?.response?.data?.errors

	if (!Array.isArray(fieldErrors) || typeof setError !== 'function') return false

	let applied = false

	fieldErrors.forEach((item) => {
		if (item?.field && item?.message) {
			setError(item.field, {
				type: 'server',
				message: item.message,
			})
			applied = true
		}
	})

	return applied
}

export { getErrorMessage, applyServerFieldErrors }
