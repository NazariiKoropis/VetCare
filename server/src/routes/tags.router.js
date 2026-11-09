import { Router } from 'express'
import { tagsController } from '#controllers/tags.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { createSchema, updateSchema } from '#validations/tags.validation.js'

const TagsRouter = Router()

TagsRouter.get('/', tagsController.getAll)
TagsRouter.post('/', authMiddleware, roleMiddleware([Role.ADMIN]), validate(createSchema), tagsController.create)
TagsRouter.put('/:id', authMiddleware, roleMiddleware([Role.ADMIN]), validateId, validate(updateSchema), tagsController.update)
TagsRouter.delete('/:id', authMiddleware, roleMiddleware([Role.ADMIN]), validateId, tagsController.delete)

export default TagsRouter
