import { Router } from 'express'
import { vetsController } from '#controllers/vets.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { uploadVetPhoto } from '#middlewares/upload.middleware.js'
import { parseFormDataJson } from '#middlewares/parse-form-data.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'
import { createSchema, updateSchema } from '#validations/vets.validation.js'

const VetsRouter = Router()


VetsRouter.get('/', vetsController.getAll)
VetsRouter.get('/:id', validateId, vetsController.getVetById)

VetsRouter.post('/',
	authMiddleware,
	roleMiddleware([Role.ADMIN]),
	uploadVetPhoto.single('photo'),
	parseFormDataJson,
	validate(createSchema),
	vetsController.create)

VetsRouter.put('/:id',
	authMiddleware,
	roleMiddleware([Role.ADMIN]),
	validateId,
	uploadVetPhoto.single('photo'),
	parseFormDataJson,
	validate(updateSchema),
	vetsController.update)

VetsRouter.delete('/:id',
	authMiddleware,
	roleMiddleware([Role.ADMIN]),
	validateId,
	vetsController.delete)

export default VetsRouter
