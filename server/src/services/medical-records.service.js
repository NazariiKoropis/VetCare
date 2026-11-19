import { AppointmentStatus, Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { userBasicSelect, ownerContactSelect } from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import { formatService } from '#utils/format-service.js'
import { removeFile } from '#utils/remove-file.js'
import {
	assertMedicalRecordReadAccess,
	assertMedicalRecordWriteAccess
} from '#utils/access-control.js'

const medicalRecordInclude = {
	appointment: {
		include: {
			service: {
				select: {
					id: true,
					title: true,
					price: true,
					durationMinutes: true,
					category: true
				}
			}
		}
	},
	pet: {
		select: {
			id: true,
			name: true,
			species: true,
			breed: true,
			gender: true,
			birthDate: true,
			weight: true,
			photoUrl: true,
			ownerId: true,
			owner: {
				select: ownerContactSelect
			}
		}
	},
	vet: {
		select: {
			userId: true,
			specialization: true,
			photoUrl: true,
			user: {
				select: userBasicSelect
			}
		}
	}
}

const formatMedicalRecord = (record) => ({
	...record,
	appointment: record.appointment
		? {
				...record.appointment,
				service: record.appointment.service
					? formatService(record.appointment.service)
					: null
			}
		: null
})

const removeFiles = async (filePaths = []) => {
	if (!filePaths.length) return
	await Promise.all(filePaths.map((filePath) => removeFile(filePath)))
}

class MedicalRecordsService {
	async create(user, data, files = []) {
		const newAttachments = (files || []).map((file) => `/uploads/records/${file.filename}`)

		try {
			const appointment = await prisma.appointment.findUnique({
				where: { id: data.appointmentId },
				include: {
					medicalRecord: {
						select: { id: true }
					}
				}
			})

			if (!appointment) {
				throw ApiError.notFound('Appointment not found')
			}

			assertMedicalRecordWriteAccess(appointment.vetId, user)

			if (appointment.status === AppointmentStatus.CANCELLED) {
				throw ApiError.badRequest('Cannot create a medical record for a cancelled appointment')
			}

			if (appointment.medicalRecord) {
				throw ApiError.conflict('Medical record already exists for this appointment')
			}

			const record = await prisma.$transaction(async (tx) => {
				if (appointment.status !== AppointmentStatus.COMPLETED) {
					await tx.appointment.update({
						where: { id: appointment.id },
						data: { status: AppointmentStatus.COMPLETED }
					})
				}

				return await tx.medicalRecord.create({
					data: {
						appointmentId: appointment.id,
						petId: appointment.petId,
						vetId: appointment.vetId,
						diagnosis: data.diagnosis,
						anamnesis: data.anamnesis ?? null,
						treatmentPlan: data.treatmentPlan ?? null,
						prescription: data.prescription ?? null,
						attachments: newAttachments
					},
					include: medicalRecordInclude
				})
			})

			return formatMedicalRecord(record)
		} catch (error) {
			await removeFiles(newAttachments)
			throw error
		}
	}

	async getAll(user, query = {}) {
		if (!user) {
			throw ApiError.unauthorized('User is not authenticated')
		}

		const { petId, vetId } = query
		const where = {}

		if (user.role === Role.CLIENT) {
			where.pet = { ownerId: user.id }
		} else if (user.role !== Role.VET && user.role !== Role.ADMIN) {
			throw ApiError.forbidden('You do not have access to medical records')
		}

		if (petId) {
			where.petId = petId
		}

		if (vetId) {
			where.vetId = vetId
		}

		const records = await prisma.medicalRecord.findMany({
			where,
			include: medicalRecordInclude,
			orderBy: {
				appointment: {
					date: 'desc'
				}
			}
		})

		return records.map(formatMedicalRecord)
	}

	async getById(user, id) {
		const record = await prisma.medicalRecord.findUnique({
			where: { id },
			include: medicalRecordInclude
		})

		if (!record) {
			throw ApiError.notFound('Medical record not found')
		}

		assertMedicalRecordReadAccess(record, user)

		return formatMedicalRecord(record)
	}

	async update(user, id, data, files = []) {
		const newAttachments = (files || []).map((file) => `/uploads/records/${file.filename}`)

		try {
			const existing = await prisma.medicalRecord.findUnique({
				where: { id }
			})

			if (!existing) {
				throw ApiError.notFound('Medical record not found')
			}

			assertMedicalRecordWriteAccess(existing.vetId, user)

			const { removeAttachments = [], ...textData } = data
			const filesToRemove = existing.attachments.filter((filePath) =>
				removeAttachments.includes(filePath)
			)
			const remainingAttachments = existing.attachments.filter(
				(filePath) => !removeAttachments.includes(filePath)
			)
			const updatedAttachments = [...remainingAttachments, ...newAttachments]

			const updatedRecord = await prisma.medicalRecord.update({
				where: { id },
				data: {
					...textData,
					attachments: updatedAttachments
				},
				include: medicalRecordInclude
			})

			await removeFiles(filesToRemove)

			return formatMedicalRecord(updatedRecord)
		} catch (error) {
			await removeFiles(newAttachments)
			throw error
		}
	}
}

const medicalRecordsService = new MedicalRecordsService()

export { medicalRecordsService }
