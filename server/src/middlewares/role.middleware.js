import ApiError from '#utils/api-error.js'

export const roleMiddleware = (roles = []) => {
	return (req, res, next) => {

		if (!req.user) {
			throw ApiError.unauthorized('User is not authenticated')
		}

		const hasRole = roles.includes(req.user.role)
		if (!hasRole) {
			throw ApiError.forbidden('Access denied. Insufficient permissions')
		}

		next()
	}
}

export default roleMiddleware
