import { prisma } from '#configs/prisma.js'
import {
	ownerContactSelect,
	vetBasicSelect,
	serviceBasicSelect,
	petSpeciesSelect
} from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import { assertOwnerOrStaff } from '#utils/access-control.js'
import { removeFile } from '#utils/remove-file.js'
import { formatService } from '#utils/format-service.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const PET_SORT_MAP = {
	name: (dir) => ({ name: dir }),
	birthDate: (dir) => ({ birthDate: dir }),
	weight: (dir) => ({ weight: dir }),
	species: (dir) => ({ species: { name: dir } })
}

const DEFAULT_PET_ORDER_BY = { name: 'asc' }

const petIncludeSpecies = {
	species: {
		select: petSpeciesSelect
	}
}

class PetsService {
	async #ensureSpeciesExists(speciesId) {
		const species = await prisma.petSpecies.findUnique({
			where: { id: speciesId },
			select: { id: true }
		})

		if (!species) {
			throw ApiError.notFound('Pet species not found')
		}
	}

	async getAll(query = {}) {
		const { search, ownerId, vetId, speciesId, gender, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (ownerId) {
			where.ownerId = ownerId
		}

		if (vetId) {
			where.appointments = {
				some: { vetId }
			}
		}

		if (search) {
			where.OR = [
				{ name: { contains: search, mode: 'insensitive' } },
				{ breed: { contains: search, mode: 'insensitive' } },
				{ species: { name: { contains: search, mode: 'insensitive' } } },
				{ owner: { firstName: { contains: search, mode: 'insensitive' } } },
				{ owner: { lastName: { contains: search, mode: 'insensitive' } } },
				{ owner: { email: { contains: search, mode: 'insensitive' } } },
				{ owner: { phone: { contains: search, mode: 'insensitive' } } }
			]
		}

		if (speciesId) {
			where.speciesId = speciesId
		}

		if (gender) {
			where.gender = gender
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, PET_SORT_MAP, DEFAULT_PET_ORDER_BY)

		const [rawPets, total] = await Promise.all([
			prisma.pet.findMany({
				where,
				include: {
					species: { select: petSpeciesSelect },
					owner: { select: ownerContactSelect },
					appointments: {
						...(vetId && { where: { vetId } }),
						select: { date: true },
						orderBy: { date: 'desc' },
						take: 1
					},
					_count: {
						select: {
							appointments: vetId ? { where: { vetId } } : true,
							medicalRecords: true
						}
					}
				},
				orderBy,
				skip,
				take
			}),
			prisma.pet.count({ where })
		])

		const pets = rawPets.map(({ appointments, ...pet }) => ({
			...pet,
			lastVisitDate: appointments?.[0]?.date ?? null
		}))

		return {
			pets,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getAllMyPets(ownerId, query = {}) {
		const { search, speciesId, gender, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = { ownerId }

		if (search) {
			where.OR = [
				{ name: { contains: search, mode: 'insensitive' } },
				{ breed: { contains: search, mode: 'insensitive' } }
			]
		}

		if (speciesId) {
			where.speciesId = speciesId
		}

		if (gender) {
			where.gender = gender
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, PET_SORT_MAP, DEFAULT_PET_ORDER_BY)

		const [pets, total] = await Promise.all([
			prisma.pet.findMany({
				where,
				include: petIncludeSpecies,
				orderBy,
				skip,
				take
			}),
			prisma.pet.count({ where })
		])

		return {
			pets,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getPetById(id, requestingUser = null) {
		const pet = await prisma.pet.findUnique({
			where: { id },
			include: {
				species: {
					select: petSpeciesSelect
				},
				owner: {
					select: ownerContactSelect
				},
				medicalRecords: {
					orderBy: { appointment: { date: 'desc' } },
					include: {
						vet: { select: vetBasicSelect }
					}
				},
				appointments: {
					orderBy: { date: 'desc' },
					include: {
						service: { select: serviceBasicSelect },
						vet: { select: vetBasicSelect }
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
			service: formatService(appointment.service)
		}))

		return {
			...pet,
			appointments: normalizedAppointments
		}
	}

	async create(ownerId, petData, photoFile = null) {
		const { name, speciesId, breed, gender, birthDate, weight, microchipNumber, additionalData } = petData

		await this.#ensureSpeciesExists(speciesId)

		const photoUrl = photoFile ? `/uploads/pets/${photoFile.filename}` : null

		return await prisma.pet.create({
			data: {
				ownerId,
				name,
				speciesId,
				breed: breed || null,
				gender,
				birthDate: birthDate ?? null,
				weight: weight !== undefined && weight !== null ? weight : null,
				microchipNumber: microchipNumber || null,
				photoUrl,
				additionalData: additionalData || null
			},
			include: petIncludeSpecies
		})
	}

	async update(id, petData, requestingUser = null, photoFile = null) {
		const pet = await prisma.pet.findUnique({
			where: { id }
		})

		if (!pet) {
			throw ApiError.notFound('Pet not found')
		}

		assertOwnerOrStaff(pet.ownerId, requestingUser, 'pet profile')

		const { birthDate, ...rest } = petData

		if (rest.speciesId !== undefined) {
			await this.#ensureSpeciesExists(rest.speciesId)
		}

		const newPhotoUrl = photoFile ? `/uploads/pets/${photoFile.filename}` : undefined

		const updatedPet = await prisma.pet.update({
			where: { id },
			data: {
				...rest,
				...(newPhotoUrl && { photoUrl: newPhotoUrl }),
				...(birthDate !== undefined && {
					birthDate: birthDate ?? null
				})
			},
			include: petIncludeSpecies
		})

		if (newPhotoUrl && pet.photoUrl) {
			await removeFile(pet.photoUrl)
		}

		return updatedPet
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

		if (pet.photoUrl) {
			await removeFile(pet.photoUrl)
		}

		return null
	}
}

const petsService = new PetsService()

export { petsService }
