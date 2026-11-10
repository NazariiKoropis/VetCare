import ApiError from '#utils/api-error.js'

const assertOwnerOrStaff = (resourceOwnerId, user, entityName = 'resource') => {
	if (user && user.role === 'CLIENT' && resourceOwnerId !== user.id) {
		throw ApiError.forbidden(`Access denied. You do not own this ${entityName}`)
	}
}

export { assertOwnerOrStaff }
