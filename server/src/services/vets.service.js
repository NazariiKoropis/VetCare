import argon2 from 'argon2'
import { Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { serviceCategorySelect, vetPublicUserSelect } from '#configs/prisma-selects.js'
import { reviewsService } from '#services/reviews.service.js'
import ApiError from '#utils/api-error.js'
import { formatLocalDate, parseDateOnly } from '#utils/date-time.js'
import { removeFiles } from '#utils/remove-file.js'
import { formatService } from '#utils/format-service.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const UPCOMING_SCHEDULES_LIMIT = 30

const VET_SORT_MAP = {
	lastName: (dir) => ({ user: { lastName: dir } }),
	rating: (dir) => ({ rating: dir }),
	hireDate: (dir) => ({ hireDate: dir })
}

const DEFAULT_VET_ORDER_BY = { user: { lastName: 'asc' } }

const vetListInclude = {
	user: { select: vetPublicUserSelect },
	tags: { include: { tag: true } },
	services: {
		include: {
			service: {
				include: {
					category: {
						select: serviceCategorySelect
					}
				}
			}
		}
	}
}

const buildVetDetailInclude = () => ({
	...vetListInclude,
	schedules: {
		where: {
			date: { gte: parseDateOnly(formatLocalDate()) }
		},
		orderBy: { date: 'asc' },
		take: UPCOMING_SCHEDULES_LIMIT
	}
})

const formatVetProfile = (vet) => ({
	userId: vet.userId,
	specialization: vet.specialization,
	hireDate: vet.hireDate,
	bio: vet.bio,
	photoUrl: vet.photoUrl,
	rating: vet.rating,
	user: vet.user,
	tags: vet.tags ? vet.tags.map((vt) => vt.tag) : [],
	services: vet.services ? vet.services.map((vs) => formatService(vs.service)) : [],
	...(vet.schedules && { schedules: vet.schedules })
})

class VetsService {
	async getAll(query = {}) {
		const { search, tagId, tagIds, serviceId, minRating, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (search) {
			where.OR = [
				{ specialization: { contains: search, mode: 'insensitive' } },
				{ user: { firstName: { contains: search, mode: 'insensitive' } } },
				{ user: { lastName: { contains: search, mode: 'insensitive' } } }
			]
		}

		const resolvedTagIds = [
			...new Set([
				...(tagId ? [tagId] : []),
				...(Array.isArray(tagIds) ? tagIds : [])
			])
		]

		if (resolvedTagIds.length > 0) {
			where.tags = {
				some:
					resolvedTagIds.length === 1
						? { tagId: resolvedTagIds[0] }
						: { tagId: { in: resolvedTagIds } }
			}
		}

		if (serviceId) {
			where.services = { some: { serviceId } }
		}

		if (minRating !== undefined) {
			where.rating = { gte: minRating }
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, VET_SORT_MAP, DEFAULT_VET_ORDER_BY)

		const [vets, total] = await Promise.all([
			prisma.veterinarian.findMany({
				where,
				include: vetListInclude,
				orderBy,
				skip,
				take
			}),
			prisma.veterinarian.count({ where })
		])

		return {
			vets: vets.map(formatVetProfile),
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getVetById(id) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: id },
			include: buildVetDetailInclude()
		})

		if (!vet) {
			throw ApiError.notFound('Veterinarian profile not found')
		}

		return formatVetProfile(vet)
	}

	async create(vetData, photoFile = null) {
		const {
			email,
			password,
			firstName,
			lastName,
			phone,
			gender,
			birthDate,
			specialization,
			hireDate,
			bio,
			tagIds = [],
			serviceIds = []
		} = vetData

		const photoUrl = photoFile ? `/uploads/vets/${photoFile.filename}` : null
		const passwordHash = await argon2.hash(password)

		const createdVet = await prisma.veterinarian.create({
			data: {
				specialization,
				hireDate: hireDate ?? null,
				bio: bio ?? null,
				photoUrl,
				user: {
					create: {
						email,
						passwordHash,
						firstName,
						lastName,
						phone,
						gender: gender ?? null,
						birthDate: birthDate ?? null,
						role: Role.VET
					}
				},
				...(tagIds.length > 0 && {
					tags: {
						createMany: {
							data: tagIds.map((tagId) => ({ tagId })),
							skipDuplicates: true
						}
					}
				}),
				...(serviceIds.length > 0 && {
					services: {
						createMany: {
							data: serviceIds.map((serviceId) => ({ serviceId })),
							skipDuplicates: true
						}
					}
				})
			},
			include: buildVetDetailInclude()
		})

		return formatVetProfile(createdVet)
	}

	async update(id, vetData, photoFile = null) {
		const existingVet = await prisma.veterinarian.findUnique({
			where: { userId: id }
		})

		if (!existingVet) {
			throw ApiError.notFound('Veterinarian profile not found')
		}

		const newPhotoUrl = photoFile ? `/uploads/vets/${photoFile.filename}` : undefined

		const {
			firstName,
			lastName,
			phone,
			gender,
			birthDate,
			specialization,
			hireDate,
			bio,
			tagIds,
			serviceIds
		} = vetData

		const userUpdates = {
			...(firstName !== undefined && { firstName }),
			...(lastName !== undefined && { lastName }),
			...(phone !== undefined && { phone }),
			...(gender !== undefined && { gender }),
			...(birthDate !== undefined && { birthDate })
		}

		const updatedVet = await prisma.veterinarian.update({
			where: { userId: id },
			data: {
				...(specialization !== undefined && { specialization }),
				...(hireDate !== undefined && { hireDate }),
				...(bio !== undefined && { bio }),
				...(newPhotoUrl !== undefined && { photoUrl: newPhotoUrl }),
				...(Object.keys(userUpdates).length > 0 && {
					user: { update: userUpdates }
				}),
				...(tagIds !== undefined && {
					tags: {
						deleteMany: {},
						...(tagIds.length > 0 && {
							createMany: {
								data: tagIds.map((tagId) => ({ tagId })),
								skipDuplicates: true
							}
						})
					}
				}),
				...(serviceIds !== undefined && {
					services: {
						deleteMany: {},
						...(serviceIds.length > 0 && {
							createMany: {
								data: serviceIds.map((serviceId) => ({ serviceId })),
								skipDuplicates: true
							}
						})
					}
				})
			},
			include: buildVetDetailInclude()
		})

		if (newPhotoUrl && existingVet.photoUrl) {
			await removeFiles([existingVet.photoUrl])
		}

		return formatVetProfile(updatedVet)
	}

	async delete(id, requestingUser = null) {
		if (requestingUser?.id === id) {
			throw ApiError.badRequest('You cannot delete your own account')
		}

		const vet = await prisma.veterinarian.findUnique({
			where: { userId: id },
			include: {
				_count: {
					select: {
						appointments: true,
						medicalRecords: true
					}
				},
				user: {
					select: {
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
				}
			}
		})

		if (!vet) {
			throw ApiError.notFound('Veterinarian profile not found')
		}

		const hasClientHistory = (vet.user?.pets ?? []).some(
			(pet) => pet._count.appointments > 0 || pet._count.medicalRecords > 0
		)

		if (
			vet._count.appointments > 0 ||
			vet._count.medicalRecords > 0 ||
			hasClientHistory
		) {
			throw ApiError.conflict(
				'Cannot delete veterinarian with existing appointments or medical records'
			)
		}

		const filesToRemove = [
			vet.photoUrl,
			...(vet.user?.pets ?? []).map((pet) => pet.photoUrl)
		].filter(Boolean)

		await prisma.$transaction(async (tx) => {
			await reviewsService.cleanupUserReviews(tx, id)
			await tx.user.delete({
				where: { id }
			})
		})

		if (filesToRemove.length > 0) {
			await removeFiles(filesToRemove)
		}

		return null
	}
}

const vetsService = new VetsService()

export { vetsService }
