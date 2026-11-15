import argon2 from 'argon2'
import { Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { removeFile } from '#utils/remove-file.js'
import { formatService } from '#utils/format-service.js'

const vetUserSelect = {
	id: true,
	firstName: true,
	lastName: true,
	email: true,
	phone: true,
	gender: true,
	birthDate: true,
	createdAt: true
}

const vetListInclude = {
	user: { select: vetUserSelect },
	tags: { include: { tag: true } },
	services: { include: { service: true } }
}

const vetDetailInclude = {
	...vetListInclude,
	schedules: { orderBy: { dayOfWeek: 'asc' } },
	reviews: {
		orderBy: { createdAt: 'desc' },
		include: {
			user: {
				select: {
					id: true,
					firstName: true,
					lastName: true
				}
			}
		}
	}
}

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
	...(vet.schedules && { schedules: vet.schedules }),
	...(vet.reviews && { reviews: vet.reviews })
})

class VetsService {
	async getAll(query = {}) {
		const { tagId, serviceId } = query

		const where = {}

		if (typeof tagId === 'string' && tagId.trim()) {
			where.tags = { some: { tagId: tagId.trim() } }
		}

		if (typeof serviceId === 'string' && serviceId.trim()) {
			where.services = { some: { serviceId: serviceId.trim() } }
		}

		const vets = await prisma.veterinarian.findMany({
			where,
			include: vetListInclude,
			orderBy: {
				user: { lastName: 'asc' }
			}
		})

		return vets.map(formatVetProfile)
	}

	async getVetById(id) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: id },
			include: vetDetailInclude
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
			include: vetDetailInclude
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
			include: vetDetailInclude
		})

		if (newPhotoUrl && existingVet.photoUrl) {
			await removeFile(existingVet.photoUrl)
		}

		return formatVetProfile(updatedVet)
	}

	async delete(id) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: id },
			include: {
				_count: {
					select: {
						appointments: true,
						medicalRecords: true
					}
				}
			}
		})

		if (!vet) {
			throw ApiError.notFound('Veterinarian profile not found')
		}

		if (vet._count.appointments > 0 || vet._count.medicalRecords > 0) {
			throw ApiError.conflict('Cannot delete veterinarian with existing appointments or medical records')
		}

		await prisma.user.delete({
			where: { id }
		})

		if (vet.photoUrl) {
			await removeFile(vet.photoUrl)
		}

		return null
	}
}

const vetsService = new VetsService()

export { vetsService }
