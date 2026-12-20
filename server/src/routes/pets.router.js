import { Router } from 'express'
import { Role } from '@prisma/client'
import { petsController } from '#controllers/pets.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import { createSchema, updateSchema, petsQuerySchema } from '#validations/pets.validation.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { uploadPetPhoto } from '#middlewares/upload.middleware.js'
import { parseFormDataJson } from '#middlewares/parse-form-data.middleware.js'

const PetsRouter = Router()

PetsRouter.use(authMiddleware)

PetsRouter.get('/',
	roleMiddleware([Role.ADMIN, Role.VET]),
	validate(petsQuerySchema, 'query'),
	petsController.getAll
)

PetsRouter.post('/',
	uploadPetPhoto.single('photo'),
	parseFormDataJson,
	validate(createSchema),
	petsController.create
)

PetsRouter.get('/my', validate(petsQuerySchema, 'query'), petsController.getAllMyPets)
PetsRouter.get('/:id', validateId(), petsController.getPetById)

PetsRouter.put('/:id',
	validateId(),
	uploadPetPhoto.single('photo'),
	parseFormDataJson,
	validate(updateSchema),
	petsController.update
)

PetsRouter.delete('/:id', validateId(), petsController.delete)

export default PetsRouter
