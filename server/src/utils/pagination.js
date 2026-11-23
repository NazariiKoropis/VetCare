const getPaginationParams = ({ page = 1, limit = 20 } = {}) => ({
	skip: (page - 1) * limit,
	take: limit,
	page,
	limit
})

const buildPaginationMeta = (total, page, limit) => ({
	page,
	limit,
	total,
	totalPages: Math.ceil(total / limit)
})

const buildOrderBy = (sortBy, sortOrder, sortMap, defaultOrderBy) => {
	if (!sortBy || !Object.hasOwn(sortMap, sortBy)) {
		return defaultOrderBy
	}

	const direction = sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : 'asc'
	const mapper = sortMap[sortBy]

	return typeof mapper === 'function' ? mapper(direction) : { [mapper]: direction }
}

export { getPaginationParams, buildPaginationMeta, buildOrderBy }
