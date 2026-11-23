import { Router } from 'express'
import { servicesController } from '#controllers/services.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { createSchema, updateSchema, servicesQuerySchema } from '#validations/services.validation.js'

const ServicesRouter = Router()

ServicesRouter.get('/', validate(servicesQuerySchema, 'query'), servicesController.getAll)
ServicesRouter.get('/:id', validateId(), servicesController.getById)

ServicesRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

ServicesRouter.post('/', validate(createSchema), servicesController.create)
ServicesRouter.put('/:id', validateId(), validate(updateSchema), servicesController.update)
ServicesRouter.delete('/:id', validateId(), servicesController.delete)

export default ServicesRouter
