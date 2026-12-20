import { AppointmentStatus, Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { serviceCategorySelect, userBasicSelect } from '#configs/prisma-selects.js'
import ApiError from '#utils/api-error.js'
import {
	getPaginationParams,
	buildPaginationMeta,
	buildOrderBy
} from '#utils/pagination.js'

const REVIEW_SORT_MAP = {
	createdAt: (dir) => ({ createdAt: dir }),
	rating: (dir) => ({ rating: dir })
}

const DEFAULT_REVIEW_ORDER_BY = { createdAt: 'desc' }

const reviewInclude = {
	user: {
		select: userBasicSelect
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

const adminReviewInclude = {
	...reviewInclude,
	user: {
		select: {
			...userBasicSelect,
			email: true
		}
	}
}

class ReviewsService {
	async #recalculateVetRating(tx, vetId) {
		const aggregation = await tx.review.aggregate({
			where: { vetId },
			_avg: { rating: true }
		})

		const avgRating = aggregation._avg.rating
			? Number(aggregation._avg.rating.toFixed(2))
			: 0

		await tx.veterinarian.update({
			where: { userId: vetId },
			data: { rating: avgRating }
		})
	}

	async #assertEligibleAndValidateServices(userId, vetId, serviceIds = []) {
		const completedAppointments = await prisma.appointment.findMany({
			where: {
				vetId,
				status: AppointmentStatus.COMPLETED,
				pet: { ownerId: userId }
			},
			select: { serviceId: true }
		})

		if (completedAppointments.length === 0) {
			throw ApiError.forbidden(
				'You can only review a veterinarian after completing at least one appointment with them'
			)
		}

		if (serviceIds.length > 0) {
			const completedServiceIds = new Set(completedAppointments.map((appt) => appt.serviceId))
			const hasInvalidService = serviceIds.some((id) => !completedServiceIds.has(id))

			if (hasInvalidService) {
				throw ApiError.badRequest(
					'One or more selected services were not part of your completed appointments with this veterinarian'
				)
			}
		}
	}

	async #attachServicesInfo(reviews) {
		if (!reviews.length) return []

		const allServiceIds = [...new Set(reviews.flatMap((review) => review.serviceIds || []))]

		let servicesMap = new Map()
		if (allServiceIds.length > 0) {
			const services = await prisma.service.findMany({
				where: { id: { in: allServiceIds } },
				select: {
					id: true,
					title: true,
					category: {
						select: serviceCategorySelect
					}
				}
			})
			servicesMap = new Map(services.map((service) => [service.id, service]))
		}

		return reviews.map(({ serviceIds = [], ...review }) => ({
			...review,
			services: serviceIds.map((id) => servicesMap.get(id)).filter(Boolean)
		}))
	}

	async #ensureVetExists(vetId) {
		const vet = await prisma.veterinarian.findUnique({
			where: { userId: vetId },
			select: { userId: true }
		})

		if (!vet) {
			throw ApiError.notFound('Veterinarian not found')
		}
	}

	async #findPaginatedReviews(baseWhere, query = {}, include = reviewInclude) {
		const { rating, minRating, maxRating, sortBy, sortOrder, page, limit } = query
		const { skip, take, page: currentPage, limit: currentLimit } = getPaginationParams({ page, limit })

		const where = { ...baseWhere }

		if (rating !== undefined) {
			where.rating = rating
		} else if (minRating !== undefined || maxRating !== undefined) {
			where.rating = {
				...(minRating !== undefined && { gte: minRating }),
				...(maxRating !== undefined && { lte: maxRating })
			}
		}

		const orderBy = buildOrderBy(sortBy, sortOrder, REVIEW_SORT_MAP, DEFAULT_REVIEW_ORDER_BY)

		const [reviews, total] = await Promise.all([
			prisma.review.findMany({
				where,
				include,
				orderBy,
				skip,
				take
			}),
			prisma.review.count({ where })
		])

		return {
			reviews: await this.#attachServicesInfo(reviews),
			pagination: buildPaginationMeta(total, currentPage, currentLimit)
		}
	}

	async getAll(query = {}) {
		const { search, vetId, userId } = query
		const where = {}

		if (vetId) {
			where.vetId = vetId
		}

		if (userId) {
			where.userId = userId
		}

		if (search) {
			where.OR = [
				{ title: { contains: search, mode: 'insensitive' } },
				{ comment: { contains: search, mode: 'insensitive' } },
				{ user: { firstName: { contains: search, mode: 'insensitive' } } },
				{ user: { lastName: { contains: search, mode: 'insensitive' } } },
				{ user: { email: { contains: search, mode: 'insensitive' } } },
				{ vet: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
				{ vet: { user: { lastName: { contains: search, mode: 'insensitive' } } } }
			]
		}

		return await this.#findPaginatedReviews(where, query, adminReviewInclude)
	}

	async getAllMyReviews(userId, query = {}) {
		return await this.#findPaginatedReviews({ userId }, query)
	}

	async getVetReviews(vetId, query = {}) {
		await this.#ensureVetExists(vetId)

		return await this.#findPaginatedReviews({ vetId }, query)
	}

	async create(userId, data) {
		const { vetId, rating, title = null, comment = null, serviceIds = [] } = data

		await this.#ensureVetExists(vetId)

		await this.#assertEligibleAndValidateServices(userId, vetId, serviceIds)

		const created = await prisma.$transaction(async (tx) => {
			const review = await tx.review.create({
				data: {
					userId,
					vetId,
					rating,
					title,
					comment,
					serviceIds
				},
				include: reviewInclude
			})

			await this.#recalculateVetRating(tx, vetId)

			return review
		})

		const [enriched] = await this.#attachServicesInfo([created])
		return enriched
	}

	async update(userId, id, data) {
		const existing = await prisma.review.findUnique({
			where: { id }
		})

		if (!existing) {
			throw ApiError.notFound('Review not found')
		}

		if (existing.userId !== userId) {
			throw ApiError.forbidden('You can only update your own reviews')
		}

		if (data.serviceIds !== undefined) {
			await this.#assertEligibleAndValidateServices(userId, existing.vetId, data.serviceIds)
		}

		const ratingChanged = data.rating !== undefined && data.rating !== existing.rating

		const updated = await prisma.$transaction(async (tx) => {
			const review = await tx.review.update({
				where: { id },
				data: {
					...(data.rating !== undefined && { rating: data.rating }),
					...(data.title !== undefined && { title: data.title }),
					...(data.comment !== undefined && { comment: data.comment }),
					...(data.serviceIds !== undefined && { serviceIds: data.serviceIds })
				},
				include: reviewInclude
			})

			if (ratingChanged) {
				await this.#recalculateVetRating(tx, existing.vetId)
			}

			return review
		})

		const [enriched] = await this.#attachServicesInfo([updated])
		return enriched
	}

	async cleanupUserReviews(tx, userId) {
		const userReviews = await tx.review.findMany({
			where: { userId },
			select: { vetId: true },
			distinct: ['vetId']
		})

		if (userReviews.length === 0) return

		await tx.review.deleteMany({
			where: { userId }
		})

		for (const { vetId } of userReviews) {
			await this.#recalculateVetRating(tx, vetId)
		}
	}

	async delete(user, id) {
		const existing = await prisma.review.findUnique({
			where: { id }
		})

		if (!existing) {
			throw ApiError.notFound('Review not found')
		}

		if (user.role !== Role.ADMIN && existing.userId !== user.id) {
			throw ApiError.forbidden('You do not have permission to delete this review')
		}

		await prisma.$transaction(async (tx) => {
			await tx.review.delete({
				where: { id }
			})

			await this.#recalculateVetRating(tx, existing.vetId)
		})

		return null
	}
}

const reviewsService = new ReviewsService()

export { reviewsService }
