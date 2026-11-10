import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { assertOwnerOrStaff } from '#utils/access-control.js'

class PetsService {
	async getAllMyPets(ownerId) {
		return await prisma.pet.findMany({
			where: { ownerId },
			orderBy: { name: 'asc' }
		})
	}

	async getPetById(id, requestingUser = null) {
		const pet = await prisma.pet.findUnique({
			where: { id },
			include: {
				owner: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
						phone: true
					}
				},
				medicalRecords: {
					orderBy: { appointment: { date: 'desc' } },
					include: {
						vet: {
							include: {
								user: {
									select: { firstName: true, lastName: true }
								}
							}
						}
					}
				},
				appointments: {
					orderBy: { date: 'desc' },
					include: {
						service: {
							select: {
								id: true,
								title: true,
								price: true,
								durationMinutes: true
							}
						},
						vet: {
							include: {
								user: {
									select: { firstName: true, lastName: true }
								}
							}
						}
					}
				}
			}
		})

		if (!pet) {
			throw ApiError.notFound('Pet not found')
		}

		assertOwnerOrStaff(pet.ownerId, requestingUser, 'pet profile')

		const normalizedAppointments = pet.appointments.map((appointment) => ({
			...appointment,
			service: {
				...appointment.service,
				price: Number(appointment.service.price)
			}
		}))

		return {
			...pet,
			appointments: normalizedAppointments
		}
	}

	async create(ownerId, petData) {
		const { name, species, breed, gender, birthDate, weight, microchipNumber, additionalData } = petData

		return await prisma.pet.create({
			data: {
				ownerId,
				name,
				species,
				breed: breed || null,
				gender,
				birthDate: birthDate ? new Date(birthDate) : null,
				weight: weight !== undefined ? weight : null,
				microchipNumber: microchipNumber || null,
				additionalData: additionalData || null
			}
		})
	}

	async update(id, petData, requestingUser = null) {
		const pet = await prisma.pet.findUnique({
			where: { id }
		})

		if (!pet) {
			throw ApiError.notFound('Pet not found')
		}

		assertOwnerOrStaff(pet.ownerId, requestingUser, 'pet profile')

		const { birthDate, ...rest } = petData

		return await prisma.pet.update({
			where: { id },
			data: {
				...rest,
				...(birthDate !== undefined && {
					birthDate: birthDate ? new Date(birthDate) : null
				})
			}
		})
	}

	async delete(id, requestingUser = null) {
		const pet = await prisma.pet.findUnique({
			where: { id },
			include: {
				_count: {
					select: {
						appointments: true,
						medicalRecords: true
					}
				}
			}
		})

		if (!pet) {
			throw ApiError.notFound('Pet not found')
		}

		assertOwnerOrStaff(pet.ownerId, requestingUser, 'pet profile')

		if (pet._count.appointments > 0 || pet._count.medicalRecords > 0) {
			throw ApiError.conflict('Cannot delete pet profile with existing appointments or medical records')
		}

		await prisma.pet.delete({
			where: { id }
		})

		return null
	}
}

const petsService = new PetsService()

export { petsService }
