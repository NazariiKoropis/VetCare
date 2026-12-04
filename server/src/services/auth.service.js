import argon2 from 'argon2'
import dayjs from 'dayjs'
import { Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { userProfileSelect } from '#configs/prisma-selects.js'
import { REFRESH_TOKEN_DAYS } from '#configs/cookie.config.js'
import { tokenService } from '#services/token.service.js'
import ApiError from '#utils/api-error.js'
import { hashToken } from '#utils/hash-token.js'

class AuthService {
	async cleanupExpiredSessions() {
		const { count } = await prisma.session.deleteMany({
			where: {
				expiresAt: { lte: new Date() }
			}
		})

		return count
	}

	async register(userData, device) {
		const { email, password, firstName, lastName, phone, gender, birthDate } = userData

		const passwordHash = await argon2.hash(password)

		const data = {
			email,
			passwordHash,
			firstName,
			lastName,
			phone: phone ?? null,
			gender: gender ?? null,
			birthDate: birthDate ? new Date(birthDate) : null,
			role: Role.CLIENT
		}

		return await prisma.$transaction(async (tx) => {
			const user = await tx.user.create({
				data,
				select: {
					id: true,
					email: true,
					firstName: true,
					lastName: true,
					role: true,
					createdAt: true
				}
			})

			const tokens = tokenService.generateTokens({
				id: user.id,
				email: user.email,
				role: user.role
			})

			await tx.session.create({
				data: {
					userId: user.id,
					token: hashToken(tokens.refreshToken),
					device,
					expiresAt: dayjs().add(REFRESH_TOKEN_DAYS, 'day').toDate()
				}
			})

			return { user, ...tokens }
		})
	}

	async login(email, password, device) {
		const user = await prisma.user.findUnique({ where: { email } })
		if (!user) {
			throw ApiError.badRequest('Invalid email or password')
		}

		const isPassValid = await argon2.verify(user.passwordHash, password)
		if (!isPassValid) {
			throw ApiError.badRequest('Invalid email or password')
		}

		const tokens = tokenService.generateTokens({
			id: user.id,
			email: user.email,
			role: user.role
		})

		await prisma.$transaction([
			prisma.session.deleteMany({
				where: {
					userId: user.id,
					expiresAt: { lte: new Date() }
				}
			}),
			prisma.session.create({
				data: {
					userId: user.id,
					token: hashToken(tokens.refreshToken),
					device,
					expiresAt: dayjs().add(REFRESH_TOKEN_DAYS, 'day').toDate()
				}
			})
		])

		const userInfo = {
			id: user.id,
			email: user.email,
			firstName: user.firstName,
			lastName: user.lastName,
			role: user.role
		}

		return { user: userInfo, ...tokens }
	}

	async logout(refreshToken) {
		if (!refreshToken) return

		await prisma.session.deleteMany({
			where: { token: hashToken(refreshToken) }
		})
	}

	async logoutAll(userId) {
		await prisma.session.deleteMany({
			where: { userId }
		})

		return null
	}

	async refresh(refreshToken, device) {
		if (!refreshToken) {
			throw ApiError.unauthorized('Refresh token is missing')
		}

		const tokenHash = hashToken(refreshToken)

		const payload = tokenService.verifyRefreshToken(refreshToken)
		if (!payload) {
			await prisma.session.deleteMany({ where: { token: tokenHash } })
			throw ApiError.unauthorized('Invalid or expired refresh token')
		}

		const session = await prisma.session.findUnique({
			where: { token: tokenHash }
		})

		if (!session || new Date() > session.expiresAt) {
			if (session) {
				await prisma.session.delete({ where: { id: session.id } })
			}
			throw ApiError.unauthorized('Session has expired or was revoked')
		}

		const user = await prisma.user.findUnique({
			where: { id: payload.id },
			select: { id: true, email: true, firstName: true, lastName: true, role: true }
		})

		if (!user) {
			await prisma.session.delete({ where: { id: session.id } })
			throw ApiError.unauthorized('User not found')
		}

		const tokens = tokenService.generateTokens({
			id: user.id,
			email: user.email,
			role: user.role
		})

		await prisma.session.update({
			where: { id: session.id },
			data: {
				token: hashToken(tokens.refreshToken),
				device: device || session.device,
				expiresAt: dayjs().add(REFRESH_TOKEN_DAYS, 'day').toDate()
			}
		})

		return { user, ...tokens }
	}

	async getMe(userId) {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: userProfileSelect
		})

		if (!user) {
			throw ApiError.notFound('User not found')
		}

		return user
	}

	async updateProfile(userId, profileData) {
		const existing = await prisma.user.findUnique({
			where: { id: userId },
			select: { id: true }
		})

		if (!existing) {
			throw ApiError.notFound('User not found')
		}

		const { firstName, lastName, phone, gender, birthDate } = profileData

		return await prisma.user.update({
			where: { id: userId },
			data: {
				...(firstName !== undefined && { firstName }),
				...(lastName !== undefined && { lastName }),
				...(phone !== undefined && { phone }),
				...(gender !== undefined && { gender }),
				...(birthDate !== undefined && { birthDate })
			},
			select: userProfileSelect
		})
	}

	async changePassword(userId, { currentPassword, newPassword }, currentRefreshToken = null) {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: { id: true, passwordHash: true }
		})

		if (!user) {
			throw ApiError.notFound('User not found')
		}

		const isCurrentValid = await argon2.verify(user.passwordHash, currentPassword)
		if (!isCurrentValid) {
			throw ApiError.badRequest('Current password is incorrect')
		}

		const isSamePassword = await argon2.verify(user.passwordHash, newPassword)
		if (isSamePassword) {
			throw ApiError.badRequest('New password must be different from the current password')
		}

		const newPasswordHash = await argon2.hash(newPassword)
		const currentTokenHash = currentRefreshToken ? hashToken(currentRefreshToken) : null

		await prisma.$transaction([
			prisma.user.update({
				where: { id: userId },
				data: { passwordHash: newPasswordHash }
			}),
			prisma.session.deleteMany({
				where: {
					userId,
					...(currentTokenHash && { token: { not: currentTokenHash } })
				}
			})
		])

		return null
	}

	async getSessions(userId, currentRefreshToken = null) {
		const now = new Date()

		await prisma.session.deleteMany({
			where: {
				userId,
				expiresAt: { lte: now }
			}
		})

		const currentTokenHash = currentRefreshToken ? hashToken(currentRefreshToken) : null

		const sessions = await prisma.session.findMany({
			where: {
				userId,
				expiresAt: { gt: now }
			},
			select: {
				id: true,
				token: true,
				device: true,
				createdAt: true,
				expiresAt: true
			},
			orderBy: { createdAt: 'desc' }
		})

		return sessions.map(({ token, ...session }) => ({
			...session,
			isCurrent: Boolean(currentTokenHash && token === currentTokenHash)
		}))
	}

	async revokeSession(userId, sessionId, currentRefreshToken = null) {
		const session = await prisma.session.findUnique({
			where: { id: sessionId },
			select: { id: true, userId: true, token: true }
		})

		if (!session) {
			throw ApiError.notFound('Session not found')
		}

		if (session.userId !== userId) {
			throw ApiError.forbidden('You do not have permission to revoke this session')
		}

		const currentTokenHash = currentRefreshToken ? hashToken(currentRefreshToken) : null
		const isCurrentSession = Boolean(currentTokenHash && session.token === currentTokenHash)

		await prisma.session.delete({
			where: { id: sessionId }
		})

		return { isCurrentSession }
	}
}

const authService = new AuthService()

export { authService }
