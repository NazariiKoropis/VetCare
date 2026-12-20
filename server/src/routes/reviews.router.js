import { Router } from 'express'
import { Role } from '@prisma/client'
import { reviewsController } from '#controllers/reviews.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	createSchema,
	updateSchema,
	reviewsQuerySchema,
	adminReviewsQuerySchema
} from '#validations/reviews.validation.js'

const ReviewsRouter = Router()

ReviewsRouter.get(
	'/',
	authMiddleware,
	roleMiddleware([Role.ADMIN]),
	validate(adminReviewsQuerySchema, 'query'),
	reviewsController.getAll
)

ReviewsRouter.get(
	'/my',
	authMiddleware,
	validate(reviewsQuerySchema, 'query'),
	reviewsController.getAllMyReviews
)

ReviewsRouter.get(
	'/:vetId',
	validateId('vetId'),
	validate(reviewsQuerySchema, 'query'),
	reviewsController.getVetReviews
)

ReviewsRouter.post(
	'/',
	authMiddleware,
	roleMiddleware([Role.CLIENT]),
	validate(createSchema),
	reviewsController.create
)

ReviewsRouter.put(
	'/:id',
	authMiddleware,
	roleMiddleware([Role.CLIENT]),
	validateId(),
	validate(updateSchema),
	reviewsController.update
)

ReviewsRouter.delete(
	'/:id',
	authMiddleware,
	validateId(),
	reviewsController.delete
)

export default ReviewsRouter
