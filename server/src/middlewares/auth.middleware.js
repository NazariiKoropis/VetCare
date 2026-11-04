import ApiError from '#utils/api-error.js'
import { tokenService } from '#services/token.service.js'

export const authMiddleware = (req, res, next) => {

	const authHeader = req.headers.authorization
	if (!authHeader) {
		throw ApiError.unauthorized('Authorization header is missing')
	}

	const [bearer, token] = authHeader.split(' ')
	if (bearer !== 'Bearer' || !token) {
		throw ApiError.unauthorized('Invalid authorization format. Format must be: Bearer <token>')
	}

	const userData = tokenService.verifyAccessToken(token)
	if (!userData) {
		throw ApiError.unauthorized('Access token is invalid or expired')
	}

	req.user = userData
	next()
}

export default authMiddleware
