import argon2 from 'argon2'
import { Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { userProfileSelect } from '#configs/prisma-selects.js'
import { reviewsService } from '#services/reviews.service.js'
import ApiError from '#utils/api-error.js'
import { removeFiles } from '#utils/remove-file.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const USER_SORT_MAP = {
	createdAt: (dir) => ({ createdAt: dir }),
	email: (dir) => ({ email: dir }),
	lastName: (dir) => ({ lastName: dir }),
	role: (dir) => ({ role: dir })
}

const DEFAULT_USER_ORDER_BY = { createdAt: 'desc' }

const adminUserSelect = {
	...userProfileSelect,
	_count: {
		select: {
			pets: true,
			reviews: true
		}
	}
}

class UsersService {
	async getAll(query = {}) {
		const { search, role, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (role) {
			where.role = role
		}

		if (search) {
			where.OR = [
				{ email: { contains: search, mode: 'insensitive' } },
				{ firstName: { contains: search, mode: 'insensitive' } },
				{ lastName: { contains: search, mode: 'insensitive' } }
			]
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, USER_SORT_MAP, DEFAULT_USER_ORDER_BY)

		const [users, total] = await Promise.all([
			prisma.user.findMany({
				where,
				select: adminUserSelect,
				orderBy,
				skip,
				take
			}),
			prisma.user.count({ where })
		])

		return {
			users,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async create(userData) {
		const {
			email,
			password,
			firstName,
			lastName,
			phone = null,
			gender = null,
			birthDate = null,
			role = Role.CLIENT,
			specialization = null
		} = userData

		const normalizedEmail = email.trim().toLowerCase()
		const existing = await prisma.user.findUnique({
			where: { email: normalizedEmail },
			select: { id: true }
		})

		if (existing) {
			throw ApiError.conflict('User with this email already exists')
		}

		if (role === Role.VET && (!specialization || specialization.length < 2)) {
			throw ApiError.badRequest('Specialization is required for veterinarians')
		}

		const passwordHash = await argon2.hash(password)

		return await prisma.$transaction(async (tx) => {
			const createdUser = await tx.user.create({
				data: {
					email: normalizedEmail,
					passwordHash,
					firstName,
					lastName,
					phone,
					gender,
					birthDate,
					role,
					...(role === Role.VET && {
						veterinarian: {
							create: {
								specialization
							}
						}
					})
				},
				select: adminUserSelect
			})

			return createdUser
		})
	}

	async updateRole(requestingUser, id, { role, specialization = null }) {
		if (requestingUser?.id === id) {
			throw ApiError.badRequest('You cannot change your own role')
		}

		const existing = await prisma.user.findUnique({
			where: { id },
			include: {
				veterinarian: {
					include: {
						_count: {
							select: {
								appointments: true,
								schedules: true,
								medicalRecords: true
							}
						}
					}
				}
			}
		})

		if (!existing) {
			throw ApiError.notFound('User not found')
		}

		if (existing.role === role) {
			return await prisma.user.findUnique({
				where: { id },
				select: adminUserSelect
			})
		}

		if (role === Role.VET) {
			const resolvedSpecialization =
				specialization || existing.veterinarian?.specialization || ''
			if (resolvedSpecialization.length < 2) {
				throw ApiError.badRequest(
					'Specialization is required when promoting a user to Veterinarian'
				)
			}

			return await prisma.$transaction(async (tx) => {
				if (!existing.veterinarian) {
					await tx.veterinarian.create({
						data: {
							userId: id,
							specialization: resolvedSpecialization
						}
					})
				} else if (specialization) {
					await tx.veterinarian.update({
						where: { userId: id },
						data: { specialization: resolvedSpecialization }
					})
				}

				await tx.session.deleteMany({ where: { userId: id } })

				return await tx.user.update({
					where: { id },
					data: { role },
					select: adminUserSelect
				})
			})
		}

		if (existing.role === Role.VET && existing.veterinarian) {
			const counts = existing.veterinarian._count
			if (
				counts.appointments > 0 ||
				counts.schedules > 0 ||
				counts.medicalRecords > 0
			) {
				throw ApiError.conflict(
					'Cannot change role from VET because this veterinarian has existing appointments, schedules, or medical records'
				)
			}

			return await prisma.$transaction(async (tx) => {
				await tx.veterinarian.delete({ where: { userId: id } })
				await tx.session.deleteMany({ where: { userId: id } })

				return await tx.user.update({
					where: { id },
					data: { role },
					select: adminUserSelect
				})
			})
		}

		return await prisma.$transaction(async (tx) => {
			await tx.session.deleteMany({ where: { userId: id } })

			return await tx.user.update({
				where: { id },
				data: { role },
				select: adminUserSelect
			})
		})
	}

	async delete(requestingUser, id) {
		if (requestingUser?.id === id) {
			throw ApiError.badRequest('You cannot delete your own account')
		}

		const existing = await prisma.user.findUnique({
			where: { id },
			include: {
				veterinarian: {
					select: {
						photoUrl: true,
						_count: {
							select: {
								appointments: true,
								medicalRecords: true
							}
						}
					}
				},
				pets: {
					select: {
						photoUrl: true,
						_count: {
							select: {
								appointments: true,
								medicalRecords: true
							}
						}
					}
				}
			}
		})

		if (!existing) {
			throw ApiError.notFound('User not found')
		}

		const hasVetHistory = Boolean(
			existing.veterinarian &&
				(existing.veterinarian._count.appointments > 0 ||
					existing.veterinarian._count.medicalRecords > 0)
		)
		const hasClientHistory = existing.pets.some(
			(pet) => pet._count.appointments > 0 || pet._count.medicalRecords > 0
		)

		if (hasVetHistory || hasClientHistory) {
			throw ApiError.conflict(
				'Cannot delete user with existing appointments or medical records'
			)
		}

		const filesToRemove = [
			existing.veterinarian?.photoUrl,
			...existing.pets.map((pet) => pet.photoUrl)
		].filter(Boolean)

		await prisma.$transaction(async (tx) => {
			await reviewsService.cleanupUserReviews(tx, id)
			await tx.user.delete({ where: { id } })
		})

		if (filesToRemove.length > 0) {
			await removeFiles(filesToRemove)
		}

		return null
	}
}

const usersService = new UsersService()

export { usersService }