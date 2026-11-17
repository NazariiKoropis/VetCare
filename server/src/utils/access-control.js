import { Role } from '@prisma/client'
import ApiError from '#utils/api-error.js'

const assertOwnerOrStaff = (resourceOwnerId, user, entityName = 'resource') => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.CLIENT && resourceOwnerId !== user.id) {
		throw ApiError.forbidden(`Access denied. You do not own this ${entityName}`)
	}
}

const assertAppointmentAccess = (appointment, user) => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.CLIENT && appointment.pet.ownerId !== user.id) {
		throw ApiError.forbidden('You do not have access to this appointment')
	}

	if (user.role === Role.VET && appointment.vetId !== user.id) {
		throw ApiError.forbidden('You do not have access to this appointment')
	}
}

export { assertOwnerOrStaff, assertAppointmentAccess }
