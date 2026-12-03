import { prisma } from '#configs/prisma.js'
import { tokenService } from '#services/token.service.js'
import ApiError from '#utils/api-error.js'
import { hashToken } from '#utils/hash-token.js'
import { REFRESH_TOKEN_DAYS } from '#configs/cookie.config.js'
import { Role } from '@prisma/client'
import argon2 from 'argon2'
import dayjs from 'dayjs'

class AuthService {
	async register(userData, device) {
		const { email, password, firstName, lastName, phone, gender, birthDate } = userData

		const passwordHash = await argon2.hash(password)

		const data = {
			email,
			passwordHash,
			firstName,
			lastName,
			phone,
			gender,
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


		await prisma.session.create({
			data: {
				userId: user.id,
				token: hashToken(tokens.refreshToken),
				device,
				expiresAt: dayjs().add(REFRESH_TOKEN_DAYS, 'day').toDate()
			}
		})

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
			select: {
				id: true,
				email: true,
				firstName: true,
				lastName: true,
				phone: true,
				gender: true,
				birthDate: true,
				role: true,
				createdAt: true,

				veterinarian: {
					select: {
						specialization: true,
						rating: true,
						photoUrl: true
					}
				}
			}
		})

		if (!user) {
			throw ApiError.notFound('User not found')
		}

		return user
	}
}

const authService = new AuthService()

export { authService }
