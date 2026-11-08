import { Router } from 'express'
import { serviceController } from '#controllers/services.controller.js'
import authMiddleware from '#middlewares/auth.middleware.js'
import roleMiddleware from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'
import validate from '#middlewares/validate.middleware.js'
import { createSchema, updateSchema } from '#validations/tags.validation.js'

const ServiceRouter = Router()

ServiceRouter.get('/', serviceController.getAll)
ServiceRouter.get('/:id', serviceController.getById)
ServiceRouter.post('/', authMiddleware, roleMiddleware([Role.ADMIN]), validate(createSchema), serviceController.create)
ServiceRouter.put('/:id', authMiddleware, roleMiddleware([Role.ADMIN]), validate(updateSchema), serviceController.update)
ServiceRouter.delete('/:id', authMiddleware, roleMiddleware([Role.ADMIN]), serviceController.delete)

export default ServiceRouter
