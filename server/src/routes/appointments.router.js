import { Router } from 'express'
import { Role } from '@prisma/client'
import { appointmentsController } from '#controllers/appointments.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	availableSlotsQuerySchema,
	appointmentsQuerySchema,
	createSchema,
	updateStatusSchema
} from '#validations/appointments.validation.js'

const AppointmentsRouter = Router()

AppointmentsRouter.get(
	'/available-slots',
	validate(availableSlotsQuerySchema, 'query'),
	appointmentsController.getAvailableSlots
)

AppointmentsRouter.use(authMiddleware)

AppointmentsRouter.get(
	'/',
	validate(appointmentsQuerySchema, 'query'),
	appointmentsController.getAll
)

AppointmentsRouter.get(
	'/:id',
	validateId(),
	appointmentsController.getById
)

AppointmentsRouter.post(
	'/',
	roleMiddleware([Role.CLIENT, Role.ADMIN]),
	validate(createSchema),
	appointmentsController.create
)

AppointmentsRouter.patch(
	'/:id/status',
	validateId(),
	validate(updateStatusSchema),
	appointmentsController.updateStatus
)

export default AppointmentsRouter
