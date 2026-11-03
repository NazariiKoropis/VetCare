import jwt from 'jsonwebtoken'

class TokenService {
	generateTokens(payload) {
		const accessToken = jwt.sign(payload, process.env.SECRET_KEY_JWT_ACCESS, {
			expiresIn: '30m'
		})

		const refreshToken = jwt.sign(payload, process.env.SECRET_KEY_JWT_REFRESH, {
			expiresIn: '7d'
		})

		return { accessToken, refreshToken }
	}

	verifyAccessToken(token) {
		try {
			return jwt.verify(token, process.env.SECRET_KEY_JWT_ACCESS)
		} catch {
			return null
		}
	}

	verifyRefreshToken(token) {
		try {
			return jwt.verify(token, process.env.SECRET_KEY_JWT_REFRESH)
		} catch {
			return null
		}
	}
}

export const tokenService = new TokenService()
