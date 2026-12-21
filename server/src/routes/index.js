import { Router } from 'express'
import AdminRouter from '#routes/admin.router.js'
import AuthRouter from '#routes/auth.router.js'
import UsersRouter from '#routes/users.router.js'
import TagsRouter from '#routes/tags.router.js'
import ServiceCategoriesRouter from '#routes/service-categories.router.js'
import ServicesRouter from '#routes/services.router.js'
import PetSpeciesRouter from '#routes/pet-species.router.js'
import PetsRouter from '#routes/pets.router.js'
import VetsRouter from '#routes/vets.router.js'
import SchedulesRouter from '#routes/schedules.router.js'
import AppointmentsRouter from '#routes/appointments.router.js'
import MedicalRecordsRouter from '#routes/medical-records.router.js'
import ReviewsRouter from '#routes/reviews.router.js'

const router = Router()

router.use('/admin', AdminRouter)
router.use('/auth', AuthRouter)
router.use('/users', UsersRouter)
router.use('/tags', TagsRouter)
router.use('/service-categories', ServiceCategoriesRouter)
router.use('/services', ServicesRouter)
router.use('/pet-species', PetSpeciesRouter)
router.use('/pets', PetsRouter)
router.use('/vets', VetsRouter)
router.use('/schedules', SchedulesRouter)
router.use('/appointments', AppointmentsRouter)
router.use('/medical-records', MedicalRecordsRouter)
router.use('/reviews', ReviewsRouter)


export default router
