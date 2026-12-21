import { AppointmentStatus } from '@prisma/client'
import { prisma } from '#configs/prisma.js'

class AdminService {
	async getStats() {
		const [
			statusGroups,
			vetsTotal,
			usersTotal,
			categories,
			species
		] = await Promise.all([
			prisma.appointment.groupBy({
				by: ['status'],
				_count: { _all: true }
			}),
			prisma.veterinarian.count(),
			prisma.user.count(),
			prisma.serviceCategory.findMany({
				select: {
					id: true,
					name: true,
					color: true,
					_count: {
						select: { services: true }
					}
				},
				orderBy: { name: 'asc' }
			}),
			prisma.petSpecies.findMany({
				select: {
					id: true,
					code: true,
					name: true,
					_count: {
						select: { pets: true }
					}
				},
				orderBy: { name: 'asc' }
			})
		])

		const statusCounts = {
			[AppointmentStatus.PENDING]: 0,
			[AppointmentStatus.CONFIRMED]: 0,
			[AppointmentStatus.COMPLETED]: 0,
			[AppointmentStatus.CANCELLED]: 0
		}

		let appointmentsTotal = 0
		for (const group of statusGroups) {
			const count = group._count?._all ?? 0
			appointmentsTotal += count
			if (group.status in statusCounts) {
				statusCounts[group.status] = count
			}
		}

		const servicesByCategory = categories.map((cat) => ({
			id: cat.id,
			name: cat.name,
			color: cat.color || '#1E3F35',
			count: cat._count?.services ?? 0
		}))

		const petsBySpecies = species.map((sp) => ({
			id: sp.id,
			code: sp.code,
			name: sp.name,
			count: sp._count?.pets ?? 0
		}))

		return {
			appointmentsTotal,
			statusCounts,
			vetsTotal,
			usersTotal,
			servicesByCategory,
			petsBySpecies
		}
	}
}

const adminService = new AdminService()

export { adminService }
