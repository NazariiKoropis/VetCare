import argon2 from 'argon2'
import { Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { removeFile } from '#utils/remove-file.js'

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

const formatVetProfile = (vet) => ({
	userId: vet.userId,
	specialization: vet.specialization,
	hireDate: vet.hireDate,
	bio: vet.bio,
	photoUrl: vet.photoUrl,
	rating: vet.rating,
	user: vet.user,
	tags: vet.tags ? vet.tags.map((vt) => vt.tag) : [],
	services: vet.services
		? vet.services.map((vs) => ({
			...vs.service,
			price: Number(vs.service.price)
		}))
		: [],
	...(vet.schedules && { schedules: vet.schedules }),
	...(vet.reviews && { reviews: vet.reviews })
})

class VetsService {
	async getAll(query = {}) {
		const { tagId, serviceId } = query

		const where = {}

		if (tagId) {
			where.tags = { some: { tagId } }
		}

		if (serviceId) {
			where.services = { some: { serviceId } }
		}

		const vets = await prisma.veterinarian.findMany({
			where,
			include: {
				user: { select: vetUserSelect },
				tags: { include: { tag: true } },
				services: { include: { service: true } }
			},
			orderBy: {
				user: { lastName: 'asc' }
			}
		})

		return vets.map(formatVetProfile)
	}

	async getVetById(id) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: id },
			include: {
				user: { select: vetUserSelect },
				tags: { include: { tag: true } },
				services: { include: { service: true } },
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

		try {
			const passwordHash = await argon2.hash(password)

			const createdUserId = await prisma.$transaction(async (tx) => {
				const user = await tx.user.create({
					data: {
						email,
						passwordHash,
						firstName,
						lastName,
						phone,
						gender: gender ?? null,
						birthDate: birthDate ?? null,
						role: Role.VET
					}
				})

				await tx.veterinarian.create({
					data: {
						userId: user.id,
						specialization,
						hireDate: hireDate ?? null,
						bio: bio ?? null,
						photoUrl
					}
				})

				if (tagIds.length > 0) {
					await tx.vetTag.createMany({
						data: tagIds.map((tagId) => ({
							vetId: user.id,
							tagId
						}))
					})
				}

				if (serviceIds.length > 0) {
					await tx.vetService.createMany({
						data: serviceIds.map((serviceId) => ({
							vetId: user.id,
							serviceId
						}))
					})
				}

				return user.id
			})

			return await this.getVetById(createdUserId)
		} catch (error) {
			if (photoUrl) {
				await removeFile(photoUrl)
			}
			throw error
		}
	}

	async update(id, vetData, photoFile = null) {
		const existingVet = await prisma.veterinarian.findUnique({
			where: { userId: id }
		})

		const newPhotoUrl = photoFile ? `/uploads/vets/${photoFile.filename}` : undefined

		if (!existingVet) {
			if (newPhotoUrl) {
				await removeFile(newPhotoUrl)
			}
			throw ApiError.notFound('Veterinarian profile not found')
		}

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

		try {
			await prisma.$transaction(async (tx) => {
				const userUpdates = {
					...(firstName !== undefined && { firstName }),
					...(lastName !== undefined && { lastName }),
					...(phone !== undefined && { phone }),
					...(gender !== undefined && { gender }),
					...(birthDate !== undefined && { birthDate })
				}

				if (Object.keys(userUpdates).length > 0) {
					await tx.user.update({
						where: { id },
						data: userUpdates
					})
				}

				const vetUpdates = {
					...(specialization !== undefined && { specialization }),
					...(hireDate !== undefined && { hireDate }),
					...(bio !== undefined && { bio }),
					...(newPhotoUrl !== undefined && { photoUrl: newPhotoUrl })
				}

				if (Object.keys(vetUpdates).length > 0) {
					await tx.veterinarian.update({
						where: { userId: id },
						data: vetUpdates
					})
				}

				if (tagIds !== undefined) {
					await tx.vetTag.deleteMany({ where: { vetId: id } })
					if (tagIds.length > 0) {

						await tx.vetTag.createMany({
							data: tagIds.map((tagId) => ({
								vetId: id, tagId
							}))
						})
					}
				}

				if (serviceIds !== undefined) {
					await tx.vetService.deleteMany({ where: { vetId: id } })
					if (serviceIds.length > 0) {
						await tx.vetService.createMany({
							data: serviceIds.map((serviceId) => ({ vetId: id, serviceId }))
						})
					}
				}
			})

			if (newPhotoUrl && existingVet.photoUrl) {
				await removeFile(existingVet.photoUrl)
			}

			return await this.getVetById(id)
		} catch (error) {
			if (newPhotoUrl) {
				await removeFile(newPhotoUrl)
			}
			throw error
		}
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
