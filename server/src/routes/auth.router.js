import { authController } from '#controllers/auth.controller.js'
import { Router } from 'express'

const AuthRouter = Router()

AuthRouter.post('/registration', authController.register)
AuthRouter.post('/login', authController.login)
AuthRouter.post('/logout', authController.logout)
AuthRouter.get('/refresh', authController.refresh)

export default AuthRouter
