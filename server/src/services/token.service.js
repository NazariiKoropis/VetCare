import { randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { JWT_ACCESS_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN } from '#configs/cookie.config.js'

class TokenService {
	generateTokens(payload) {
		const accessToken = jwt.sign(payload, process.env.SECRET_KEY_JWT_ACCESS, {
			expiresIn: JWT_ACCESS_EXPIRES_IN
		})

		const refreshToken = jwt.sign(
			{ ...payload, jti: randomUUID() },
			process.env.SECRET_KEY_JWT_REFRESH,
			{
				expiresIn: JWT_REFRESH_EXPIRES_IN
			}
		)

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

const tokenService = new TokenService()

export { tokenService }
