import { Router } from 'express'
import { Role } from '@prisma/client'
import { schedulesController } from '#controllers/schedules.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	createSchema,
	bulkCreateSchema,
	updateSchema,
	scheduleQuerySchema
} from '#validations/schedules.validation.js'

const SchedulesRouter = Router()

SchedulesRouter.get(
	'/:vetId',
	validateId('vetId'),
	validate(scheduleQuerySchema, 'query'),
	schedulesController.getAll
)

SchedulesRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

SchedulesRouter.post(
	'/bulk',
	validate(bulkCreateSchema),
	schedulesController.bulkCreate
)

SchedulesRouter.post(
	'/',
	validate(createSchema),
	schedulesController.create
)

SchedulesRouter.put(
	'/:id',
	validateId(),
	validate(updateSchema),
	schedulesController.update
)

SchedulesRouter.delete(
	'/:id',
	validateId(),
	schedulesController.delete
)

export default SchedulesRouter
