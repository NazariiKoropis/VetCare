import ApiError from '#utils/api-error.js'

const assertOwnerOrStaff = (resourceOwnerId, user, entityName = 'resource') => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === 'CLIENT' && resourceOwnerId !== user.id) {
		throw ApiError.forbidden(`Access denied. You do not own this ${entityName}`)
	}
}

export { assertOwnerOrStaff }
