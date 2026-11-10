import ApiError from '#utils/api-error.js'

const parseFormDataJson = (req, res, next) => {
	if (req.body?.data && typeof req.body.data === 'string') {
		try {
			req.body = JSON.parse(req.body.data)
		} catch {
			throw ApiError.badRequest('Invalid JSON payload in "data" field')
		}
	}
	next()
}

export { parseFormDataJson }
