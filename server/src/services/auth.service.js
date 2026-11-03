import { prisma } from '#configs/prisma.js'
import { tokenService } from '#services/token.service.js'
import ApiError from '#utils/api-error.js'
import { Role } from '@prisma/client'
import argon2 from 'argon2'
import dayjs from 'dayjs'

class AuthService {
	async register(userData, device) {
		const { email, password, firstName, lastName, phone, gender, birthDate } = userData

		const candidate = await prisma.user.findUnique({ where: { email } })
		if (candidate) {
			throw ApiError.conflict('Користувач з такою поштою вже існує')
		}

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

		const user = await prisma.user.create({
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

		await prisma.session.create({
			data: {
				userId: user.id,
				token: tokens.refreshToken,
				device,
				expiresAt: dayjs().add(7, 'day').toDate()
			}
		})

		return { user, ...tokens }
	}

	async login(email, password, device) {
		const user = await prisma.user.findUnique({ where: { email } })
		if (!user) {
			throw ApiError.badRequest('Невірний email або пароль')
		}

		const isPassValid = await argon2.verify(user.passwordHash, password)
		if (!isPassValid) {
			throw ApiError.badRequest('Невірний email або пароль')
		}

		const tokens = tokenService.generateTokens({
			id: user.id,
			email: user.email,
			role: user.role
		})


		await prisma.session.create({
			data: {
				userId: user.id,
				token: tokens.refreshToken,
				device,
				expiresAt: dayjs().add(7, 'day').toDate()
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
			where: { token: refreshToken }
		})
	}

	async refresh(refreshToken, device) {
		if (!refreshToken) {
			throw ApiError.unauthorized('Відсутній refresh токен')
		}

		const payload = tokenService.verifyRefreshToken(refreshToken)
		if (!payload) {
			await prisma.session.deleteMany({ where: { token: refreshToken } })
			throw ApiError.unauthorized('Невалідний або прострочений refresh токен')
		}

		const session = await prisma.session.findUnique({
			where: { token: refreshToken }
		})

		if (!session || new Date() > session.expiresAt) {
			if (session) {
				await prisma.session.delete({ where: { id: session.id } })
			}
			throw ApiError.unauthorized('Сесія закінчилася або була відкликана')
		}

		const user = await prisma.user.findUnique({
			where: { id: payload.id },
			select: { id: true, email: true, firstName: true, lastName: true, role: true }
		})

		if (!user) {
			await prisma.session.delete({ where: { id: session.id } })
			throw ApiError.unauthorized('Користувача не знайдено')
		}

		const tokens = tokenService.generateTokens({
			id: user.id,
			email: user.email,
			role: user.role
		})


		await prisma.session.update({
			where: { id: session.id },
			data: {
				token: tokens.refreshToken,
				device: device || session.device,
				expiresAt: dayjs().add(7, 'day').toDate()
			}
		})

		return { user, ...tokens }
	}
}

export const authService = new AuthService()
