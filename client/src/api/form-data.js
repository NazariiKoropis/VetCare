const isFileList = (value) =>
	typeof FileList !== 'undefined' && value instanceof FileList

const isBinaryFile = (value) =>
	(typeof Blob !== 'undefined' && value instanceof Blob) ||
	(typeof File !== 'undefined' && value instanceof File)

const buildFormData = (payload = {}, filesByField = {}) => {
	const formData = new FormData()
	const normalizedPayload =
		payload && typeof payload === 'object' ? payload : {}

	formData.append('data', JSON.stringify(normalizedPayload))

	if (!filesByField || typeof filesByField !== 'object') {
		return formData
	}

	for (const [fieldName, fieldFiles] of Object.entries(filesByField)) {
		if (!fieldName || fieldFiles === undefined || fieldFiles === null) {
			continue
		}

		if (Array.isArray(fieldFiles) || isFileList(fieldFiles)) {
			for (const file of Array.from(fieldFiles)) {
				if (isBinaryFile(file)) {
					formData.append(fieldName, file)
				}
			}
			continue
		}

		if (isBinaryFile(fieldFiles)) {
			formData.append(fieldName, fieldFiles)
		}
	}

	return formData
}

export { buildFormData }
