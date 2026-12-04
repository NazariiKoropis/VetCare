import { Router } from 'express'
import { authController } from '#controllers/auth.controller.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { authLimiter, refreshLimiter } from '#middlewares/rate-limit.middleware.js'
import {
	loginSchema,
	registerSchema,
	updateProfileSchema,
	changePasswordSchema
} from '#validations/auth.validation.js'

const AuthRouter = Router()

AuthRouter.post('/registration', authLimiter, validate(registerSchema), authController.register)
AuthRouter.post('/login', authLimiter, validate(loginSchema), authController.login)
AuthRouter.post('/logout', authController.logout)
AuthRouter.get('/refresh', refreshLimiter, authController.refresh)

AuthRouter.use(authMiddleware)

AuthRouter.get('/me', authController.getMe)
AuthRouter.patch('/me', validate(updateProfileSchema), authController.updateProfile)
AuthRouter.patch('/password', authLimiter, validate(changePasswordSchema), authController.changePassword)

AuthRouter.get('/sessions', authController.getSessions)
AuthRouter.post('/logout-all', authController.logoutAll)
AuthRouter.delete('/sessions/:id', validateId(), authController.revokeSession)

export default AuthRouter
