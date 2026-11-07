import { authService } from '#services/auth.service.js'

const COOKIE_OPTIONS = {
	maxAge: 7 * 24 * 60 * 60 * 1000,
	httpOnly: true,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production'
}

class AuthController {

	register = async (req, res) => {
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.register(req.body, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(201).json({
			user: result.user,
			accessToken: result.accessToken
		})
	}

	login = async (req, res) => {
		const { email, password } = req.body
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.login(email, password, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(200).json({
			user: result.user,
			accessToken: result.accessToken
		})
	}

	logout = async (req, res) => {
		const { refreshToken } = req.cookies

		await authService.logout(refreshToken)

		res.clearCookie('refreshToken', {
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production'
		})

		res.status(200).json({ message: 'Successfully logged out' })
	}

	refresh = async (req, res) => {
		const { refreshToken } = req.cookies
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.refresh(refreshToken, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(200).json({
			user: result.user,
			accessToken: result.accessToken
		})
	}

	getMe = async (req, res) => {
		const user = await authService.getMe(req.user.id)

		res.status(200).json({
			message: 'User profile fetched successfully',
			user
		})
	}
}

export const authController = new AuthController()
