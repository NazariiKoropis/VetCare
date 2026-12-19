import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const PET_SPECIES_SORT_MAP = {
	name: (dir) => ({ name: dir }),
	code: (dir) => ({ code: dir })
}

const DEFAULT_PET_SPECIES_ORDER_BY = { name: 'asc' }

const petSpeciesIncludeCount = {
	_count: {
		select: {
			pets: true
		}
	}
}

class PetSpeciesService {
	async getAll(query = {}) {
		const { search, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (search) {
			where.OR = [
				{ name: { contains: search, mode: 'insensitive' } },
				{ code: { contains: search, mode: 'insensitive' } }
			]
		}

		const orderBy = buildOrderBy(
			sortBy,
			sortOrder,
			PET_SPECIES_SORT_MAP,
			DEFAULT_PET_SPECIES_ORDER_BY
		)

		const [petSpecies, total] = await Promise.all([
			prisma.petSpecies.findMany({
				where,
				include: petSpeciesIncludeCount,
				orderBy,
				skip,
				take
			}),
			prisma.petSpecies.count({ where })
		])

		return {
			petSpecies,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async create({ code, name }) {
		const existingSpecies = await prisma.petSpecies.findFirst({
			where: {
				OR: [
					{ code: { equals: code, mode: 'insensitive' } },
					{ name: { equals: name, mode: 'insensitive' } }
				]
			}
		})

		if (existingSpecies) {
			throw ApiError.conflict('Pet species with this code or name already exists')
		}

		return await prisma.petSpecies.create({
			data: {
				code,
				name
			},
			include: petSpeciesIncludeCount
		})
	}

	async update(id, data) {
		const existingSpecies = await prisma.petSpecies.findUnique({
			where: { id }
		})

		if (!existingSpecies) {
			throw ApiError.notFound('Pet species not found')
		}

		const duplicateChecks = []
		if (data.code && data.code.toLowerCase() !== existingSpecies.code.toLowerCase()) {
			duplicateChecks.push({ code: { equals: data.code, mode: 'insensitive' } })
		}
		if (data.name && data.name.toLowerCase() !== existingSpecies.name.toLowerCase()) {
			duplicateChecks.push({ name: { equals: data.name, mode: 'insensitive' } })
		}

		if (duplicateChecks.length > 0) {
			const duplicateSpecies = await prisma.petSpecies.findFirst({
				where: {
					OR: duplicateChecks,
					id: { not: id }
				}
			})

			if (duplicateSpecies) {
				throw ApiError.conflict('Pet species with this code or name already exists')
			}
		}

		return await prisma.petSpecies.update({
			where: { id },
			data,
			include: petSpeciesIncludeCount
		})
	}

	async delete(id) {
		const species = await prisma.petSpecies.findUnique({
			where: { id },
			include: petSpeciesIncludeCount
		})

		if (!species) {
			throw ApiError.notFound('Pet species not found')
		}

		if (species._count.pets > 0) {
			throw ApiError.conflict('Cannot delete pet species with linked pets')
		}

		await prisma.petSpecies.delete({
			where: { id }
		})

		return null
	}
}

const petSpeciesService = new PetSpeciesService()

export { petSpeciesService }
