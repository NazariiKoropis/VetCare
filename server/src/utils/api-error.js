class ApiError extends Error {
	constructor(status, message, errors = []) {
		super(message)
		this.status = status
		this.errors = errors

		Error.captureStackTrace(this, this.constructor)
	}

	static badRequest(message, errors = []) {
		return new ApiError(400, message, errors)
	}

	static unauthorized(message = 'The user is not authorized') {
		return new ApiError(401, message)
	}

	static forbidden(message = 'Access is denied') {
		return new ApiError(403, message)
	}

	static notFound(message = 'Resource not found') {
		return new ApiError(404, message)
	}

	static conflict(message = 'Data or resource conflict') {
		return new ApiError(409, message)
	}

	static internal(message = 'Internal server error') {
		return new ApiError(500, message)
	}
}

export default ApiError
