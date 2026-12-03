import fs from 'fs/promises'
import path, { dirname } from 'path'
import { AppointmentStatus, Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { petBasicSelect, vetBasicSelect, serviceBasicSelect } from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import { formatService } from '#utils/format-service.js'
import { removeFiles } from '#utils/remove-file.js'
import {
	assertMedicalRecordReadAccess,
	assertMedicalRecordWriteAccess
} from '#utils/access-control.js'
import { parseDateOnly } from '#utils/date-time.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const __dirname = dirname(import.meta.filename)
const RECORDS_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/records')

const MEDICAL_RECORD_SORT_MAP = {
	date: (dir) => ({ appointment: { date: dir } }),
	diagnosis: (dir) => ({ diagnosis: dir })
}

const DEFAULT_MEDICAL_RECORD_ORDER_BY = { appointment: { date: 'desc' } }

const medicalRecordInclude = {
	appointment: {
		include: {
			service: { select: serviceBasicSelect }
		}
	},
	pet: {
		select: {
			...petBasicSelect,
			gender: true,
			birthDate: true,
			weight: true
		}
	},
	vet: { select: vetBasicSelect }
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

		const { petId, vetId, from, to, search, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })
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

		if (from || to) {
			where.appointment = {
				date: {
					...(from && { gte: parseDateOnly(from) }),
					...(to && { lte: parseDateOnly(to) })
				}
			}
		}

		if (search) {
			where.OR = [
				{ diagnosis: { contains: search, mode: 'insensitive' } },
				{ anamnesis: { contains: search, mode: 'insensitive' } }
			]
		}

		const orderBy = buildOrderBy(
			sortBy,
			sortOrder,
			MEDICAL_RECORD_SORT_MAP,
			DEFAULT_MEDICAL_RECORD_ORDER_BY
		)

		const [records, total] = await Promise.all([
			prisma.medicalRecord.findMany({
				where,
				include: medicalRecordInclude,
				orderBy,
				skip,
				take
			}),
			prisma.medicalRecord.count({ where })
		])

		return {
			medicalRecords: records.map(formatMedicalRecord),
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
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

	async getAttachmentPath(user, filename) {
		const safeFilename = path.basename(filename)

		if (!safeFilename || safeFilename !== filename || safeFilename.includes('..')) {
			throw ApiError.badRequest('Invalid attachment filename')
		}

		const fullPath = path.resolve(RECORDS_UPLOADS_DIR, safeFilename)
		if (!fullPath.startsWith(RECORDS_UPLOADS_DIR + path.sep)) {
			throw ApiError.badRequest('Invalid attachment path')
		}

		const record = await prisma.medicalRecord.findFirst({
			where: {
				attachments: {
					hasSome: [
						`/uploads/records/${safeFilename}`,
						`/api/medical-records/attachments/${safeFilename}`
					]
				}
			},
			select: {
				id: true,
				pet: {
					select: { ownerId: true }
				}
			}
		})

		if (!record) {
			throw ApiError.notFound('Medical record attachment not found')
		}

		assertMedicalRecordReadAccess(record, user)

		try {
			await fs.access(fullPath)
		} catch {
			throw ApiError.notFound('Attachment file not found on server')
		}

		return fullPath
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
