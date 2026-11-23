import { Router } from 'express'
import { tagsController } from '#controllers/tags.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { createSchema, updateSchema, tagsQuerySchema } from '#validations/tags.validation.js'

const TagsRouter = Router()

TagsRouter.get('/', validate(tagsQuerySchema, 'query'), tagsController.getAll)

TagsRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

TagsRouter.post('/', validate(createSchema), tagsController.create)
TagsRouter.put('/:id', validateId(), validate(updateSchema), tagsController.update)
TagsRouter.delete('/:id', validateId(), tagsController.delete)

export default TagsRouter
