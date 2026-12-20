import { Router } from 'express'
import { Role } from '@prisma/client'
import { usersController } from '#controllers/users.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	usersQuerySchema,
	createUserSchema,
	updateUserRoleSchema
} from '#validations/users.validation.js'

const UsersRouter = Router()

UsersRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

UsersRouter.get('/', validate(usersQuerySchema, 'query'), usersController.getAll)
UsersRouter.post('/', validate(createUserSchema), usersController.create)
UsersRouter.patch('/:id/role', validateId(), validate(updateUserRoleSchema), usersController.updateRole)
UsersRouter.delete('/:id', validateId(), usersController.delete)

export default UsersRouter