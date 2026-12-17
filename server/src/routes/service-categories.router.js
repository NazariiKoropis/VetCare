import { Router } from 'express'
import { Role } from '@prisma/client'
import { serviceCategoriesController } from '#controllers/service-categories.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	createSchema,
	updateSchema,
	serviceCategoriesQuerySchema
} from '#validations/service-categories.validation.js'

const ServiceCategoriesRouter = Router()

ServiceCategoriesRouter.get(
	'/',
	validate(serviceCategoriesQuerySchema, 'query'),
	serviceCategoriesController.getAll
)

ServiceCategoriesRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

ServiceCategoriesRouter.post('/', validate(createSchema), serviceCategoriesController.create)
ServiceCategoriesRouter.put('/:id', validateId(), validate(updateSchema), serviceCategoriesController.update)
ServiceCategoriesRouter.delete('/:id', validateId(), serviceCategoriesController.delete)

export default ServiceCategoriesRouter
