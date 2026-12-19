import { Router } from 'express'
import { Role } from '@prisma/client'
import { petSpeciesController } from '#controllers/pet-species.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	createSchema,
	updateSchema,
	petSpeciesQuerySchema
} from '#validations/pet-species.validation.js'

const PetSpeciesRouter = Router()

PetSpeciesRouter.get(
	'/',
	validate(petSpeciesQuerySchema, 'query'),
	petSpeciesController.getAll
)

PetSpeciesRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

PetSpeciesRouter.post('/', validate(createSchema), petSpeciesController.create)
PetSpeciesRouter.put('/:id', validateId(), validate(updateSchema), petSpeciesController.update)
PetSpeciesRouter.delete('/:id', validateId(), petSpeciesController.delete)

export default PetSpeciesRouter
