import { AppointmentStatus } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { parseDateOnly, timeToMinutes, intervalsOverlap } from '#utils/date-time.js'
import { createSchema } from '#validations/schedules.validation.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const SCHEDULE_SORT_MAP = {
	date: (dir) => ({ date: dir })
}

const DEFAULT_SCHEDULE_ORDER_BY = { date: 'asc' }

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

		const { from, to, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const dateFilter = {}
		if (from) dateFilter.gte = parseDateOnly(from)
		if (to) dateFilter.lte = parseDateOnly(to)

		const where = {
			vetId,
			...(Object.keys(dateFilter).length > 0 && { date: dateFilter })
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, SCHEDULE_SORT_MAP, DEFAULT_SCHEDULE_ORDER_BY)

		const [schedules, total] = await Promise.all([
			prisma.schedule.findMany({
				where,
				orderBy,
				skip,
				take
			}),
			prisma.schedule.count({ where })
		])

		return {
			schedules,
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	#resolveBulkTargetDates({ from, to, daysOfWeek, dates }) {
		if (Array.isArray(dates)) {
			return [...dates].sort().map(parseDateOnly)
		}

		const allowedDays = daysOfWeek ? new Set(daysOfWeek) : null
		const start = parseDateOnly(from)
		const end = parseDateOnly(to)
		const targetDates = []

		for (const cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
			if (!allowedDays || allowedDays.has(cursor.getUTCDay())) {
				targetDates.push(new Date(cursor))
			}
		}

		return targetDates
	}

	async create(scheduleData) {
		const { vetId, date, startTime, endTime, breakStart = null, breakEnd = null } = scheduleData

		await this.#ensureVetExists(vetId)

		// Uniqueness (vetId, date) is enforced by the DB; P2002 is mapped to 409 in error.middleware.js
		return await prisma.schedule.create({
			data: { vetId, date: parseDateOnly(date), startTime, endTime, breakStart, breakEnd }
		})
	}

	async bulkCreate(bulkData) {
		const {
			vetId,
			startTime,
			endTime,
			breakStart = null,
			breakEnd = null,
			from,
			to,
			daysOfWeek,
			dates,
			skipExisting = false
		} = bulkData

		await this.#ensureVetExists(vetId)

		const targetDates = this.#resolveBulkTargetDates({ from, to, daysOfWeek, dates })

		if (targetDates.length === 0) {
			throw ApiError.badRequest('No dates match the specified range and daysOfWeek filter')
		}

		return await prisma.$transaction(async (tx) => {
			const existingSchedules = await tx.schedule.findMany({
				where: {
					vetId,
					date: { in: targetDates }
				},
				select: { date: true },
				orderBy: { date: 'asc' }
			})

			const existingDateSet = new Set(
				existingSchedules.map((s) => s.date.toISOString().split('T')[0])
			)

			if (!skipExisting && existingDateSet.size > 0) {
				throw ApiError.conflict(
					`Work shifts already exist for the following dates: ${[...existingDateSet].join(', ')}`
				)
			}

			const datesToCreate = skipExisting
				? targetDates.filter((d) => !existingDateSet.has(d.toISOString().split('T')[0]))
				: targetDates

			const skippedDates = skipExisting ? [...existingDateSet] : []

			if (datesToCreate.length === 0) {
				return {
					schedules: [],
					createdCount: 0,
					skippedDates
				}
			}

			await tx.schedule.createMany({
				data: datesToCreate.map((date) => ({
					vetId,
					date,
					startTime,
					endTime,
					breakStart,
					breakEnd
				}))
			})

			const createdSchedules = await tx.schedule.findMany({
				where: {
					vetId,
					date: { in: datesToCreate }
				},
				orderBy: { date: 'asc' }
			})

			return {
				schedules: createdSchedules,
				createdCount: createdSchedules.length,
				skippedDates
			}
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
