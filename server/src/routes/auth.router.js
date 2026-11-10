import { authController } from '#controllers/auth.controller.js'
import { Router } from 'express'
import validate from '#middlewares/validate.middleware.js'
import { loginSchema, registerSchema } from '#validations/auth.validation.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'

const AuthRouter = Router()

AuthRouter.post('/registration', validate(registerSchema), authController.register)
AuthRouter.post('/login', validate(loginSchema), authController.login)
AuthRouter.post('/logout', authController.logout)
AuthRouter.get('/refresh', authController.refresh)

AuthRouter.get('/me', authMiddleware, authController.getMe)

export default AuthRouter
