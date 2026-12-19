import { prisma } from '#configs/prisma.js'
import { serviceCategorySelect } from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import { formatService } from '#utils/format-service.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const SERVICE_SORT_MAP = {
	title: (dir) => ({ title: dir }),
	price: (dir) => ({ price: dir }),
	durationMinutes: (dir) => ({ durationMinutes: dir }),
	category: (dir) => ({ category: { name: dir } })
}

const DEFAULT_SERVICE_ORDER_BY = { title: 'asc' }

const serviceIncludeCategory = {
	category: {
		select: serviceCategorySelect
	}
}

class ServicesService {
	async #ensureCategoryExists(categoryId) {
		const category = await prisma.serviceCategory.findUnique({
			where: { id: categoryId },
			select: { id: true }
		})

		if (!category) {
			throw ApiError.notFound('Service category not found')
		}
	}

	async getAll(query = {}) {
		const { search, categoryId, categoryIds, minPrice, maxPrice, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (search) {
			where.OR = [
				{ title: { contains: search, mode: 'insensitive' } },
				{ description: { contains: search, mode: 'insensitive' } }
			]
		}

		const resolvedCategoryIds = [
			...new Set([
				...(categoryId ? [categoryId] : []),
				...(Array.isArray(categoryIds) ? categoryIds : [])
			])
		]

		if (resolvedCategoryIds.length > 0) {
			where.categoryId =
				resolvedCategoryIds.length === 1
					? resolvedCategoryIds[0]
					: { in: resolvedCategoryIds }
		}

		if (minPrice !== undefined || maxPrice !== undefined) {
			where.price = {
				...(minPrice !== undefined && { gte: minPrice }),
				...(maxPrice !== undefined && { lte: maxPrice })
			}
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, SERVICE_SORT_MAP, DEFAULT_SERVICE_ORDER_BY)

		const [services, total] = await Promise.all([
			prisma.service.findMany({
				where,
				include: serviceIncludeCategory,
				orderBy,
				skip,
				take
			}),
			prisma.service.count({ where })
		])

		return {
			services: services.map(formatService),
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getById(id) {
		const service = await prisma.service.findUnique({
			where: { id },
			include: serviceIncludeCategory
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		return formatService(service)
	}

	async create(serviceData) {
		const { title, description, price, durationMinutes, categoryId } = serviceData

		await this.#ensureCategoryExists(categoryId)

		const existingService = await prisma.service.findFirst({
			where: {
				title: {
					equals: title,
					mode: 'insensitive'
				}
			}
		})

		if (existingService) {
			throw ApiError.conflict('Service with this title already exists')
		}

		const createdService = await prisma.service.create({
			data: {
				title,
				description,
				price,
				durationMinutes,
				categoryId
			},
			include: serviceIncludeCategory
		})

		return formatService(createdService)
	}

	async update(id, serviceData) {
		const service = await prisma.service.findUnique({
			where: { id }
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		if (serviceData.categoryId !== undefined) {
			await this.#ensureCategoryExists(serviceData.categoryId)
		}

		if (serviceData.title && serviceData.title.toLowerCase() !== service.title.toLowerCase()) {
			const duplicateService = await prisma.service.findFirst({
				where: {
					title: {
						equals: serviceData.title,
						mode: 'insensitive'
					},
					id: {
						not: id
					}
				}
			})

			if (duplicateService) {
				throw ApiError.conflict('Another service with this title already exists')
			}
		}

		const updatedService = await prisma.service.update({
			where: { id },
			data: serviceData,
			include: serviceIncludeCategory
		})

		return formatService(updatedService)
	}

	async delete(id) {
		const service = await prisma.service.findUnique({
			where: { id },
			include: {
				_count: {
					select: {
						appointments: true
					}
				}
			}
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		if (service._count.appointments > 0) {
			throw ApiError.conflict('Cannot delete service with active appointment history')
		}

		await prisma.$transaction([
			prisma.vetService.deleteMany({
				where: { serviceId: id }
			}),
			prisma.service.delete({
				where: { id }
			})
		])

		return null
	}
}

const servicesService = new ServicesService()

export { servicesService }
