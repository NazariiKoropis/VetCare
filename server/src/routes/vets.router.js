import { Router } from 'express'
import { vetsController } from '#controllers/vets.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import { createSchema, updateSchema } from '#validations/pets.validation.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { uploadPetPhoto } from '#middlewares/upload.middleware.js'
import { parseFormDataJson } from '#middlewares/parse-form-data.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { Role } from '@prisma/client'


const VetsRouter = Router()

VetsRouter.use(authMiddleware)

VetsRouter.post('/', roleMiddleware([Role.ADMIN]), vetsController.create)

VetsRouter.get('/my', vetsController.getAllMyPets)
VetsRouter.get('/:id', vetsController.getPetById)

VetsRouter.put('/:id', vetsController.update)

VetsRouter.delete('/:id', vetsController.delete)

export default VetsRouter
