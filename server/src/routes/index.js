import { Router } from 'express'
import AuthRouter from './auth.router.js'
import TagsRouter from './tag.router.js'
import ServiceRouter from './services.router.js'

const router = Router()

router.use('/auth', AuthRouter)
router.use('/tags', TagsRouter)
router.use('/services', ServiceRouter)

export default router
