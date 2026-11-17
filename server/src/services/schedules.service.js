import { AppointmentStatus, DayOfWeek } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { timeToMinutes } from '#utils/time-to-minutes.js'
import { createSchema } from '#validations/schedules.validation.js'

const DAY_ORDER = {
	[DayOfWeek.MONDAY]: 1,
	[DayOfWeek.TUESDAY]: 2,
	[DayOfWeek.WEDNESDAY]: 3,
	[DayOfWeek.THURSDAY]: 4,
	[DayOfWeek.FRIDAY]: 5,
	[DayOfWeek.SATURDAY]: 6,
	[DayOfWeek.SUNDAY]: 7
}

const JS_DAY_TO_ENUM = [
	DayOfWeek.SUNDAY,
	DayOfWeek.MONDAY,
	DayOfWeek.TUESDAY,
	DayOfWeek.WEDNESDAY,
	DayOfWeek.THURSDAY,
	DayOfWeek.FRIDAY,
	DayOfWeek.SATURDAY
]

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

	async #assertNoConflictingAppointments(vetId, dayOfWeek, newIntervals = null) {
		const today = new Date()
		today.setUTCHours(0, 0, 0, 0)

		const upcomingAppointments = await prisma.appointment.findMany({
			where: {
				vetId,
				date: { gte: today },
				status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] }
			},
			select: { date: true, startTime: true, endTime: true }
		})

		const appointmentsOnDay = upcomingAppointments.filter(
			(appt) => JS_DAY_TO_ENUM[appt.date.getUTCDay()] === dayOfWeek
		)

		if (appointmentsOnDay.length === 0) return

		if (!newIntervals) {
			throw ApiError.conflict(
				`Cannot delete ${dayOfWeek} shift because there are upcoming appointments scheduled on this day`
			)
		}

		const shiftStart = timeToMinutes(newIntervals.startTime)
		const shiftEnd = timeToMinutes(newIntervals.endTime)
		const hasBreak = Boolean(newIntervals.breakStart && newIntervals.breakEnd)
		const breakStart = hasBreak ? timeToMinutes(newIntervals.breakStart) : null
		const breakEnd = hasBreak ? timeToMinutes(newIntervals.breakEnd) : null

		const hasConflict = appointmentsOnDay.some((appt) => {
			const start = timeToMinutes(appt.startTime)
			const end = timeToMinutes(appt.endTime)

			const isOutsideShift = start < shiftStart || end > shiftEnd
			const isOverlappingBreak = hasBreak && start < breakEnd && end > breakStart

			return isOutsideShift || isOverlappingBreak
		})

		if (hasConflict) {
			throw ApiError.conflict(
				`Cannot update ${dayOfWeek} shift because existing upcoming appointments conflict with the new hours or break`
			)
		}
	}

	async getAllByVet(vetId) {
		await this.#ensureVetExists(vetId)

		const schedules = await prisma.schedule.findMany({
			where: { vetId }
		})

		return schedules.sort(
			(a, b) => DAY_ORDER[a.dayOfWeek] - DAY_ORDER[b.dayOfWeek]
		)
	}

	async create(scheduleData) {
		const { vetId, dayOfWeek, startTime, endTime, breakStart = null, breakEnd = null } = scheduleData

		await this.#ensureVetExists(vetId)

		return await prisma.schedule.create({
			data: { vetId, dayOfWeek, startTime, endTime, breakStart, breakEnd }
		})
	}

	async update(id, scheduleData) {
		const existing = await this.#findScheduleOrThrow(id)

		const merged = {
			vetId: existing.vetId,
			dayOfWeek: existing.dayOfWeek,
			startTime: scheduleData.startTime ?? existing.startTime,
			endTime: scheduleData.endTime ?? existing.endTime,
			breakStart: scheduleData.breakStart !== undefined ? scheduleData.breakStart : existing.breakStart,
			breakEnd: scheduleData.breakEnd !== undefined ? scheduleData.breakEnd : existing.breakEnd
		}

		await createSchema.parseAsync(merged)

		await this.#assertNoConflictingAppointments(existing.vetId, existing.dayOfWeek, merged)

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

		await this.#assertNoConflictingAppointments(existing.vetId, existing.dayOfWeek)

		await prisma.schedule.delete({
			where: { id }
		})

		return null
	}
}

const schedulesService = new SchedulesService()

export { schedulesService }
