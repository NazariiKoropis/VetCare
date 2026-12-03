import { Router } from 'express'
import { authController } from '#controllers/auth.controller.js'
import validate from '#middlewares/validate.middleware.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { authLimiter, refreshLimiter } from '#middlewares/rate-limit.middleware.js'
import { loginSchema, registerSchema } from '#validations/auth.validation.js'

const AuthRouter = Router()

AuthRouter.post('/registration', authLimiter, validate(registerSchema), authController.register)
AuthRouter.post('/login', authLimiter, validate(loginSchema), authController.login)
AuthRouter.post('/logout', authController.logout)
AuthRouter.get('/refresh', refreshLimiter, authController.refresh)

AuthRouter.get('/me', authMiddleware, authController.getMe)

export default AuthRouter
