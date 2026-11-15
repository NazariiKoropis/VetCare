import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'
import { formatService } from '#utils/format-service.js'

class ServicesService {
	async getAll() {
		const services = await prisma.service.findMany({
			orderBy: {
				title: 'asc'
			}
		})

		return services.map(formatService)
	}

	async getById(id) {
		const service = await prisma.service.findUnique({
			where: { id }
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		return formatService(service)
	}

	async create(serviceData) {
		const { title, description, price, durationMinutes, category } = serviceData

		const existingService = await prisma.service.findFirst({
			where: {
				title: {
					equals: title,
					mode: 'insensitive'
				}
			}
		})

		if (existingService) {
			throw ApiError.conflict('Service with this title already exists')
		}

		const createdService = await prisma.service.create({
			data: {
				title,
				description,
				price,
				durationMinutes,
				category
			}
		})

		return formatService(createdService)
	}

	async update(id, serviceData) {
		const service = await prisma.service.findUnique({
			where: { id }
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		if (serviceData.title && serviceData.title.toLowerCase() !== service.title.toLowerCase()) {
			const duplicateService = await prisma.service.findFirst({
				where: {
					title: {
						equals: serviceData.title,
						mode: 'insensitive'
					},
					id: {
						not: id
					}
				}
			})

			if (duplicateService) {
				throw ApiError.conflict('Another service with this title already exists')
			}
		}

		const updatedService = await prisma.service.update({
			where: { id },
			data: serviceData
		})

		return formatService(updatedService)
	}

	async delete(id) {
		const service = await prisma.service.findUnique({
			where: { id },
			include: {
				_count: {
					select: {
						appointments: true
					}
				}
			}
		})

		if (!service) {
			throw ApiError.notFound('Service not found')
		}

		if (service._count.appointments > 0) {
			throw ApiError.conflict('Cannot delete service with active appointment history')
		}

		await prisma.$transaction([
			prisma.vetService.deleteMany({
				where: { serviceId: id }
			}),
			prisma.service.delete({
				where: { id }
			})
		])

		return { id }
	}
}

const servicesService = new ServicesService()

export { servicesService }
