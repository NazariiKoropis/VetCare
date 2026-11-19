import { AppointmentStatus } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { parseDateOnly, timeToMinutes, intervalsOverlap } from '#utils/date-time.js'
import { createSchema } from '#validations/schedules.validation.js'

class SchedulesService {
	async #ensureVetExists(vetId) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: vetId },
			select: { userId: true }
		})

		if (!vet) {
			throw ApiError.notFound('Veterinarian not found')
		}
	}

	async #findScheduleOrThrow(id) {
		const schedule = await prisma.schedule.findUnique({
			where: { id }
		})

		if (!schedule) {
			throw ApiError.notFound('Schedule entry not found')
		}

		return schedule
	}

	async #assertNoConflictingAppointments(vetId, date, newIntervals = null) {
		const appointmentsOnDate = await prisma.appointment.findMany({
			where: {
				vetId,
				date,
				status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] }
			},
			select: { startTime: true, endTime: true }
		})

		if (appointmentsOnDate.length === 0) return

		const dateLabel = date.toISOString().split('T')[0]

		if (!newIntervals) {
			throw ApiError.conflict(
				`Cannot delete shift on ${dateLabel} because there are upcoming appointments scheduled on this date`
			)
		}

		const shiftStart = timeToMinutes(newIntervals.startTime)
		const shiftEnd = timeToMinutes(newIntervals.endTime)
		const hasBreak = Boolean(newIntervals.breakStart && newIntervals.breakEnd)
		const breakStart = hasBreak ? timeToMinutes(newIntervals.breakStart) : null
		const breakEnd = hasBreak ? timeToMinutes(newIntervals.breakEnd) : null

		const hasConflict = appointmentsOnDate.some((appt) => {
			const start = timeToMinutes(appt.startTime)
			const end = timeToMinutes(appt.endTime)

			const isOutsideShift = start < shiftStart || end > shiftEnd
			const isOverlappingBreak = hasBreak && intervalsOverlap(start, end, breakStart, breakEnd)

			return isOutsideShift || isOverlappingBreak
		})

		if (hasConflict) {
			throw ApiError.conflict(
				`Cannot update shift on ${dateLabel} because existing upcoming appointments conflict with the new hours or break`
			)
		}
	}

	async getAllByVet(vetId, query = {}) {
		await this.#ensureVetExists(vetId)

		const { from, to } = query
		const dateFilter = {}

		if (from) dateFilter.gte = parseDateOnly(from)
		if (to) dateFilter.lte = parseDateOnly(to)

		return await prisma.schedule.findMany({
			where: {
				vetId,
				...(Object.keys(dateFilter).length > 0 && { date: dateFilter })
			},
			orderBy: { date: 'asc' }
		})
	}

	async create(scheduleData) {
		const { vetId, date, startTime, endTime, breakStart = null, breakEnd = null } = scheduleData

		await this.#ensureVetExists(vetId)

		const parsedDate = parseDateOnly(date)

		const existing = await prisma.schedule.findUnique({
			where: {
				vetId_date: { vetId, date: parsedDate }
			}
		})

		if (existing) {
			throw ApiError.conflict(`Work shift for ${date} already exists`)
		}

		return await prisma.schedule.create({
			data: { vetId, date: parsedDate, startTime, endTime, breakStart, breakEnd }
		})
	}

	async update(id, scheduleData) {
		const existing = await this.#findScheduleOrThrow(id)

		const merged = {
			vetId: existing.vetId,
			startTime: scheduleData.startTime ?? existing.startTime,
			endTime: scheduleData.endTime ?? existing.endTime,
			breakStart: scheduleData.breakStart !== undefined ? scheduleData.breakStart : existing.breakStart,
			breakEnd: scheduleData.breakEnd !== undefined ? scheduleData.breakEnd : existing.breakEnd
		}

		const validation = createSchema.omit({ date: true }).safeParse(merged)
		if (!validation.success) {
			throw validation.error
		}

		await this.#assertNoConflictingAppointments(existing.vetId, existing.date, merged)

		return await prisma.schedule.update({
			where: { id },
			data: {
				startTime: merged.startTime,
				endTime: merged.endTime,
				breakStart: merged.breakStart,
				breakEnd: merged.breakEnd
			}
		})
	}

	async delete(id) {
		const existing = await this.#findScheduleOrThrow(id)

		await this.#assertNoConflictingAppointments(existing.vetId, existing.date)

		await prisma.schedule.delete({
			where: { id }
		})

		return null
	}
}

const schedulesService = new SchedulesService()

export { schedulesService }
