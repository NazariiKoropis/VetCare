import { authService } from '#services/auth.service.js'
import {
	COOKIE_OPTIONS,
	CLEAR_COOKIE_OPTIONS,
	SESSION_HINT_COOKIE_NAME,
	SESSION_HINT_COOKIE_OPTIONS,
	CLEAR_SESSION_HINT_COOKIE_OPTIONS
} from '#configs/cookie.config.js'

class AuthController {
	register = async (req, res) => {
		const userAgent = req.headers['user-agent'] || 'Unknown Device'
		const result = await authService.register(req.body, userAgent)

		res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)
		res.cookie(SESSION_HINT_COOKIE_NAME, '1', SESSION_HINT_COOKIE_OPTIONS)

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
		res.cookie(SESSION_HINT_COOKIE_NAME, '1', SESSION_HINT_COOKIE_OPTIONS)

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
		res.clearCookie(SESSION_HINT_COOKIE_NAME, CLEAR_SESSION_HINT_COOKIE_OPTIONS)

		res.status(200).json({
			success: true,
			message: 'Successfully logged out',
			data: null
		})
	}

	logoutAll = async (req, res) => {
		await authService.logoutAll(req.user.id)

		res.clearCookie('refreshToken', CLEAR_COOKIE_OPTIONS)
		res.clearCookie(SESSION_HINT_COOKIE_NAME, CLEAR_SESSION_HINT_COOKIE_OPTIONS)

		res.status(200).json({
			success: true,
			message: 'Successfully logged out from all devices',
			data: null
		})
	}

	refresh = async (req, res) => {
		const { refreshToken } = req.cookies
		const userAgent = req.headers['user-agent'] || 'Unknown Device'

		try {
			const result = await authService.refresh(refreshToken, userAgent)

			res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS)
			res.cookie(SESSION_HINT_COOKIE_NAME, '1', SESSION_HINT_COOKIE_OPTIONS)

			res.status(200).json({
				success: true,
				message: 'Tokens refreshed successfully',
				data: {
					user: result.user,
					accessToken: result.accessToken
				}
			})
		} catch (error) {
			res.clearCookie('refreshToken', CLEAR_COOKIE_OPTIONS)
			res.clearCookie(SESSION_HINT_COOKIE_NAME, CLEAR_SESSION_HINT_COOKIE_OPTIONS)
			throw error
		}
	}

	getMe = async (req, res) => {
		const user = await authService.getMe(req.user.id)

		res.status(200).json({
			success: true,
			message: 'User profile fetched successfully',
			data: { user }
		})
	}

	updateProfile = async (req, res) => {
		const user = await authService.updateProfile(req.user.id, req.body)

		res.status(200).json({
			success: true,
			message: 'User profile updated successfully',
			data: { user }
		})
	}

	changePassword = async (req, res) => {
		const { refreshToken } = req.cookies
		await authService.changePassword(req.user.id, req.body, refreshToken)

		res.status(200).json({
			success: true,
			message: 'Password updated successfully',
			data: null
		})
	}

	getSessions = async (req, res) => {
		const { refreshToken } = req.cookies
		const sessions = await authService.getSessions(req.user.id, refreshToken)

		res.status(200).json({
			success: true,
			message: 'Active sessions fetched successfully',
			data: { sessions }
		})
	}

	revokeSession = async (req, res) => {
		const { id } = req.params
		const { refreshToken } = req.cookies
		const { isCurrentSession } = await authService.revokeSession(req.user.id, id, refreshToken)

		if (isCurrentSession) {
			res.clearCookie('refreshToken', CLEAR_COOKIE_OPTIONS)
			res.clearCookie(SESSION_HINT_COOKIE_NAME, CLEAR_SESSION_HINT_COOKIE_OPTIONS)
		}

		res.status(200).json({
			success: true,
			message: 'Session revoked successfully',
			data: null
		})
	}
}

const authController = new AuthController()

export { authController }
