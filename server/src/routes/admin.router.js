import { Router } from 'express'
import { Role } from '@prisma/client'
import { adminController } from '#controllers/admin.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'

const AdminRouter = Router()

AdminRouter.use(authMiddleware, roleMiddleware([Role.ADMIN]))

AdminRouter.get('/stats', adminController.getStats)

export default AdminRouter
