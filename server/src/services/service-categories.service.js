import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const CATEGORY_SORT_MAP = {
	name: (dir) => ({ name: dir })
}

const DEFAULT_CATEGORY_ORDER_BY = { name: 'asc' }

const categoryIncludeCount = {
	_count: {
		select: {
			services: true
		}
	}
}

class ServiceCategoriesService {
	async getAll(query = {}) {
		const { search, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (search) {
			where.name = { contains: search, mode: 'insensitive' }
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, CATEGORY_SORT_MAP, DEFAULT_CATEGORY_ORDER_BY)

		const [serviceCategories, total] = await Promise.all([
			prisma.serviceCategory.findMany({
				where,
				include: categoryIncludeCount,
				orderBy,
				skip,
				take
			}),
			prisma.serviceCategory.count({ where })
		])

		return {
			serviceCategories,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async create({ name, color }) {
		const existingCategory = await prisma.serviceCategory.findFirst({
			where: {
				name: {
					equals: name,
					mode: 'insensitive'
				}
			}
		})

		if (existingCategory) {
			throw ApiError.conflict('Service category with this name already exists')
		}

		return await prisma.serviceCategory.create({
			data: {
				name,
				...(color !== undefined && { color })
			},
			include: categoryIncludeCount
		})
	}

	async update(id, data) {
		const existingCategory = await prisma.serviceCategory.findUnique({
			where: { id }
		})

		if (!existingCategory) {
			throw ApiError.notFound('Service category not found')
		}

		if (data.name && data.name.toLowerCase() !== existingCategory.name.toLowerCase()) {
			const duplicateCategory = await prisma.serviceCategory.findFirst({
				where: {
					name: {
						equals: data.name,
						mode: 'insensitive'
					},
					id: {
						not: id
					}
				}
			})

			if (duplicateCategory) {
				throw ApiError.conflict('Service category with this name already exists')
			}
		}

		return await prisma.serviceCategory.update({
			where: { id },
			data,
			include: categoryIncludeCount
		})
	}

	async delete(id) {
		const category = await prisma.serviceCategory.findUnique({
			where: { id },
			include: categoryIncludeCount
		})

		if (!category) {
			throw ApiError.notFound('Service category not found')
		}

		if (category._count.services > 0) {
			throw ApiError.conflict('Cannot delete service category with linked services')
		}

		await prisma.serviceCategory.delete({
			where: { id }
		})

		return null
	}
}

const serviceCategoriesService = new ServiceCategoriesService()

export { serviceCategoriesService }
