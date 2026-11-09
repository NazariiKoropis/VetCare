import { Router } from 'express'
import AuthRouter from './auth.router.js'
import TagsRouter from './tags.router.js'
import ServicesRouter from './services.router.js'
import PetsRouter from './pets.router.js'

const router = Router()

router.use('/auth', AuthRouter)
router.use('/tags', TagsRouter)
router.use('/services', ServicesRouter)
router.use('/pets', PetsRouter)

export default router
