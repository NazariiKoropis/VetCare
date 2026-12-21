import { AppointmentStatus, Prisma, Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { petBasicSelect, vetBasicSelect, serviceBasicSelect } from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import { formatService } from '#utils/format-service.js'
import { assertOwnerOrStaff, assertAppointmentAccess } from '#utils/access-control.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const APPOINTMENT_SORT_MAP = {
	date: (dir) => [{ date: dir }, { startTime: 'asc' }],
	status: (dir) => ({ status: dir })
}

const DEFAULT_APPOINTMENT_ORDER_BY = [{ date: 'desc' }, { startTime: 'asc' }]
import {
	SLOT_STEP_MINUTES,
	timeToMinutes,
	minutesToTime,
	parseDateOnly,
	getTodayBounds,
	intervalsOverlap
} from '#utils/date-time.js'

const ACTIVE_STATUSES = [
	AppointmentStatus.PENDING,
	AppointmentStatus.CONFIRMED,
	AppointmentStatus.COMPLETED
]

const TERMINAL_STATUSES = [
	AppointmentStatus.COMPLETED,
	AppointmentStatus.CANCELLED
]

const appointmentInclude = {
	pet: { select: petBasicSelect },
	vet: { select: vetBasicSelect },
	service: { select: serviceBasicSelect },
	medicalRecord: {
		select: {
			id: true
		}
	}
}

const formatAppointment = (appt) => ({
	...appt,
	service: appt.service ? formatService(appt.service) : null
})

class AppointmentsService {
	async #getVetServiceAndSchedule(vetId, serviceId, parsedDate) {
		const vetService = await prisma.vetService.findUnique({
			where: {
				vetId_serviceId: { vetId, serviceId }
			},
			include: {
				service: true
			}
		})

		if (!vetService) {
			throw ApiError.badRequest('Selected veterinarian does not provide this service or does not exist')
		}

		const schedule = await prisma.schedule.findUnique({
			where: {
				vetId_date: { vetId, date: parsedDate }
			}
		})

		return {
			service: vetService.service,
			schedule
		}
	}

	async getAvailableSlots({ vetId, serviceId, date }) {
		const parsedDate = parseDateOnly(date)
		const { todayStr, currentMinutes } = getTodayBounds()

		if (date < todayStr) {
			return []
		}

		const { service, schedule } = await this.#getVetServiceAndSchedule(vetId, serviceId, parsedDate)

		if (!schedule) {
			return []
		}

		const bookedAppointments = await prisma.appointment.findMany({
			where: {
				vetId,
				date: parsedDate,
				status: { in: ACTIVE_STATUSES }
			},
			select: {
				startTime: true,
				endTime: true
			}
		})

		const bookedIntervals = bookedAppointments.map((appt) => ({
			start: timeToMinutes(appt.startTime),
			end: timeToMinutes(appt.endTime)
		}))

		const shiftStart = timeToMinutes(schedule.startTime)
		const shiftEnd = timeToMinutes(schedule.endTime)
		const hasBreak = Boolean(schedule.breakStart && schedule.breakEnd)
		const breakStart = hasBreak ? timeToMinutes(schedule.breakStart) : null
		const breakEnd = hasBreak ? timeToMinutes(schedule.breakEnd) : null
		const duration = service.durationMinutes

		const availableSlots = []
		const isToday = date === todayStr

		for (let slotStart = shiftStart; slotStart + duration <= shiftEnd; slotStart += SLOT_STEP_MINUTES) {
			const slotEnd = slotStart + duration

			if (isToday && slotStart <= currentMinutes) {
				continue
			}

			if (hasBreak && intervalsOverlap(slotStart, slotEnd, breakStart, breakEnd)) {
				continue
			}

			const isBooked = bookedIntervals.some(
				(interval) => intervalsOverlap(slotStart, slotEnd, interval.start, interval.end)
			)

			if (isBooked) {
				continue
			}

			availableSlots.push({
				startTime: minutesToTime(slotStart),
				endTime: minutesToTime(slotEnd)
			})
		}

		return availableSlots
	}

	async create(user, appointmentData) {
		const { petId, vetId, serviceId, date, startTime, notes = null } = appointmentData
		const parsedDate = parseDateOnly(date)
		const { todayStr, currentMinutes } = getTodayBounds()

		const startMin = timeToMinutes(startTime)

		if (startMin % SLOT_STEP_MINUTES !== 0) {
			throw ApiError.badRequest(`Start time must align with a ${SLOT_STEP_MINUTES}-minute grid`)
		}

		if (date < todayStr || (date === todayStr && startMin <= currentMinutes)) {
			throw ApiError.badRequest('Cannot book an appointment in the past')
		}

		const pet = await prisma.pet.findUnique({
			where: { id: petId },
			select: { id: true, ownerId: true }
		})

		if (!pet) {
			throw ApiError.notFound('Pet not found')
		}

		assertOwnerOrStaff(pet.ownerId, user, 'pet profile')

		const { service, schedule } = await this.#getVetServiceAndSchedule(vetId, serviceId, parsedDate)

		if (!schedule) {
			throw ApiError.badRequest('Veterinarian does not work on the selected day')
		}

		const endMin = startMin + service.durationMinutes
		const endTime = minutesToTime(endMin)

		const shiftStart = timeToMinutes(schedule.startTime)
		const shiftEnd = timeToMinutes(schedule.endTime)

		if (startMin < shiftStart || endMin > shiftEnd) {
			throw ApiError.badRequest('Selected time falls outside the veterinarian work shift')
		}

		if (schedule.breakStart && schedule.breakEnd) {
			const breakStart = timeToMinutes(schedule.breakStart)
			const breakEnd = timeToMinutes(schedule.breakEnd)

			if (intervalsOverlap(startMin, endMin, breakStart, breakEnd)) {
				throw ApiError.badRequest('Selected time overlaps with the veterinarian break')
			}
		}

		const initialStatus =
			user.role === Role.ADMIN ? AppointmentStatus.CONFIRMED : AppointmentStatus.PENDING

		const lockKey = `${vetId}:${date}`

		const createdAppointment = await prisma.$transaction(
			async (tx) => {
				await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`

				const sameDayAppointments = await tx.appointment.findMany({
					where: {
						vetId,
						date: parsedDate,
						status: { in: ACTIVE_STATUSES }
					},
					select: {
						startTime: true,
						endTime: true
					}
				})

				const hasOverlap = sameDayAppointments.some((appt) =>
					intervalsOverlap(
						startMin,
						endMin,
						timeToMinutes(appt.startTime),
						timeToMinutes(appt.endTime)
					)
				)

				if (hasOverlap) {
					throw ApiError.conflict('This time slot has already been booked')
				}

				return await tx.appointment.create({
					data: {
						petId,
						vetId,
						serviceId,
						date: parsedDate,
						startTime,
						endTime,
						status: initialStatus,
						notes
					},
					include: appointmentInclude
				})
			},
			{
				isolationLevel: Prisma.TransactionIsolationLevel.Serializable
			}
		)

		return formatAppointment(createdAppointment)
	}

	async getAll(user, query = {}) {
		const { search, date, from, to, status, vetId, petId, serviceId, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })
		const where = {}

		if (user.role === Role.CLIENT) {
			where.pet = { ownerId: user.id }
		} else if (user.role === Role.VET) {
			where.vetId = user.id
		} else if (user.role === Role.ADMIN) {
			if (vetId) {
				where.vetId = vetId
			}
		} else {
			throw ApiError.forbidden('Access denied')
		}

		if (petId) {
			where.petId = petId
		}

		if (serviceId) {
			where.serviceId = serviceId
		}

		if (date) {
			where.date = parseDateOnly(date)
		} else if (from || to) {
			where.date = {
				...(from && { gte: parseDateOnly(from) }),
				...(to && { lte: parseDateOnly(to) })
			}
		}

		if (status) {
			where.status = status
		}

		if (search) {
			where.AND = [
				{
					OR: [
						{ pet: { name: { contains: search, mode: 'insensitive' } } },
						{ pet: { species: { name: { contains: search, mode: 'insensitive' } } } },
						{ pet: { owner: { firstName: { contains: search, mode: 'insensitive' } } } },
						{ pet: { owner: { lastName: { contains: search, mode: 'insensitive' } } } },
						{ pet: { owner: { email: { contains: search, mode: 'insensitive' } } } },
						{ vet: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
						{ vet: { user: { lastName: { contains: search, mode: 'insensitive' } } } },
						{ service: { title: { contains: search, mode: 'insensitive' } } }
					]
				}
			]
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, APPOINTMENT_SORT_MAP, DEFAULT_APPOINTMENT_ORDER_BY)

		const [appointments, total] = await Promise.all([
			prisma.appointment.findMany({
				where,
				include: appointmentInclude,
				orderBy,
				skip,
				take
			}),
			prisma.appointment.count({ where })
		])

		return {
			appointments: appointments.map(formatAppointment),
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getById(user, id) {
		const appointment = await prisma.appointment.findUnique({
			where: { id },
			include: appointmentInclude
		})

		if (!appointment) {
			throw ApiError.notFound('Appointment not found')
		}

		assertAppointmentAccess(appointment, user)

		return formatAppointment(appointment)
	}

	async updateStatus(user, id, status) {
		const appointment = await prisma.appointment.findUnique({
			where: { id },
			include: {
				pet: { select: { ownerId: true } },
				medicalRecord: { select: { id: true } }
			}
		})

		if (!appointment) {
			throw ApiError.notFound('Appointment not found')
		}

		assertAppointmentAccess(appointment, user)

		if (appointment.medicalRecord && status === AppointmentStatus.CANCELLED) {
			throw ApiError.conflict('Cannot cancel an appointment that already has a medical record')
		}

		if (TERMINAL_STATUSES.includes(appointment.status)) {
			throw ApiError.badRequest(`Cannot change status of an already ${appointment.status.toLowerCase()} appointment`)
		}

		if (appointment.medicalRecord && status !== AppointmentStatus.COMPLETED) {
			throw ApiError.conflict('Cannot change status of an appointment that already has a medical record')
		}

		if (user.role === Role.CLIENT && status !== AppointmentStatus.CANCELLED) {
			throw ApiError.forbidden('Clients can only cancel their appointments')
		}

		const updated = await prisma.appointment.update({
			where: { id },
			data: { status },
			include: appointmentInclude
		})

		return formatAppointment(updated)
	}
}

const appointmentsService = new AppointmentsService()

export { appointmentsService }
