import { Role } from '@prisma/client'
import ApiError from '#utils/api-error.js'

const assertOwnerOrStaff = (resourceOwnerId, user, entityName = 'resource') => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.ADMIN || user.role === Role.VET) {
		return
	}

	if (user.role === Role.CLIENT && resourceOwnerId === user.id) {
		return
	}

	throw ApiError.forbidden(`Access denied. You do not own this ${entityName}`)
}

const assertAppointmentAccess = (appointment, user) => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.ADMIN) {
		return
	}

	if (user.role === Role.CLIENT && appointment?.pet?.ownerId === user.id) {
		return
	}

	if (user.role === Role.VET && appointment?.vetId === user.id) {
		return
	}

	throw ApiError.forbidden('You do not have access to this appointment')
}

const assertMedicalRecordReadAccess = (record, user) => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.ADMIN || user.role === Role.VET) {
		return
	}

	if (user.role === Role.CLIENT && record?.pet?.ownerId === user.id) {
		return
	}

	throw ApiError.forbidden('You do not have access to this medical record')
}

const assertMedicalRecordWriteAccess = (recordVetId, user) => {
	if (!user) {
		throw ApiError.unauthorized('User is not authenticated')
	}

	if (user.role === Role.ADMIN) {
		return
	}

	if (user.role === Role.VET && recordVetId === user.id) {
		return
	}

	throw ApiError.forbidden('You do not have permission to modify this medical record')
}

export {
	assertOwnerOrStaff,
	assertAppointmentAccess,
	assertMedicalRecordReadAccess,
	assertMedicalRecordWriteAccess
}
