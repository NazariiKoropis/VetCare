import { authService } from '#services/auth.service.js'
import { COOKIE_OPTIONS, CLEAR_COOKIE_OPTIONS } from '#configs/cookie.config.js'

class AuthController {
	register = async (req, res) => {
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.register(req.body, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(201).json({
			success: true,
			message: 'Registration successful',
			data: {
				user: result.user,
				accessToken: result.accessToken
			}
		})
	}

	login = async (req, res) => {
		const { email, password } = req.body
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.login(email, password, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(200).json({
			success: true,
			message: 'Login successful',
			data: {
				user: result.user,
				accessToken: result.accessToken
			}
		})
	}

	logout = async (req, res) => {
		const { refreshToken } = req.cookies

		await authService.logout(refreshToken)

		res.clearCookie('refreshToken', CLEAR_COOKIE_OPTIONS)

		res.status(200).json({
			success: true,
			message: 'Successfully logged out',
			data: null
		})
	}

	refresh = async (req, res) => {
		const { refreshToken } = req.cookies
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.refresh(refreshToken, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)

		res.status(200).json({
			success: true,
			message: 'Tokens refreshed successfully',
			data: {
				user: result.user,
				accessToken: result.accessToken
			}
		})
	}

	getMe = async (req, res) => {
		const user = await authService.getMe(req.user.id)

		res.status(200).json({
			success: true,
			message: 'User profile fetched successfully',
			data: { user }
		})
	}
}

const authController = new AuthController()

export { authController }
