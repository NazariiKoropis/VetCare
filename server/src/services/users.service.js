import { prisma } from '#configs/prisma.js'
import { userProfileSelect } from '#configs/prisma-selects.js'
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
}

const usersService = new UsersService()

export { usersService }
