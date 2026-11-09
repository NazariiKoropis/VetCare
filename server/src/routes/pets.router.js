import { Router } from 'express'
import { petsController } from '#controllers/pets.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import { createSchema, updateSchema } from '#validations/pets.validation.js'
import validateId from '#middlewares/validate-id.middleware.js'

const PetsRouter = Router()

PetsRouter.post('/', authMiddleware, validate(createSchema), petsController.create)
PetsRouter.get('/my', authMiddleware, petsController.getAllMyPets)


PetsRouter.get('/:id', authMiddleware, validateId, petsController.getPetById)
PetsRouter.put('/:id', authMiddleware, validateId, validate(updateSchema), petsController.update)
PetsRouter.delete('/:id', authMiddleware, validateId, petsController.delete)

export default PetsRouter
