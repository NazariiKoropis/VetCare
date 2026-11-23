import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const TAG_SORT_MAP = {
	name: (dir) => ({ name: dir })
}

const DEFAULT_TAG_ORDER_BY = { name: 'asc' }

class TagsService {
	async getAll(query = {}) {
		const { search, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = {}

		if (search) {
			where.name = { contains: search, mode: 'insensitive' }
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, TAG_SORT_MAP, DEFAULT_TAG_ORDER_BY)

		const [tags, total] = await Promise.all([
			prisma.tag.findMany({
				where,
				orderBy,
				skip,
				take
			}),
			prisma.tag.count({ where })
		])

		return {
			tags,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async create(tagData) {
		const { name, color } = tagData

		return await prisma.tag.create({
			data: {
				name,
				color
			}
		})
	}

	async update(id, tagData) {
		const tag = await prisma.tag.findUnique({
			where: { id }
		})

		if (!tag) {
			throw ApiError.notFound('Tag not found')
		}

		return await prisma.tag.update({
			where: { id },
			data: tagData
		})
	}

	async delete(id) {

		const tag = await prisma.tag.findUnique({
			where: { id }
		})

		if (!tag) {
			throw ApiError.notFound('Tag not found')
		}

		await prisma.tag.delete({
			where: { id }
		})

		return null
	}
}

const tagsService = new TagsService()

export { tagsService }
