import { Router } from 'express'
import { Role } from '@prisma/client'
import { medicalRecordsController } from '#controllers/medical-records.controller.js'
import { authMiddleware } from '#middlewares/auth.middleware.js'
import { roleMiddleware } from '#middlewares/role.middleware.js'
import { uploadRecordFiles } from '#middlewares/upload.middleware.js'
import { parseFormDataJson } from '#middlewares/parse-form-data.middleware.js'
import validate from '#middlewares/validate.middleware.js'
import validateId from '#middlewares/validate-id.middleware.js'
import {
	createSchema,
	updateSchema,
	medicalRecordsQuerySchema,
	attachmentParamsSchema
} from '#validations/medical-records.validation.js'

const MedicalRecordsRouter = Router()

MedicalRecordsRouter.use(authMiddleware)

MedicalRecordsRouter.get(
	'/',
	validate(medicalRecordsQuerySchema, 'query'),
	medicalRecordsController.getAll
)

MedicalRecordsRouter.get(
	'/attachments/:filename',
	validate(attachmentParamsSchema, 'params'),
	medicalRecordsController.getAttachment
)

MedicalRecordsRouter.get(
	'/:id',
	validateId(),
	medicalRecordsController.getById
)

MedicalRecordsRouter.post(
	'/',
	roleMiddleware([Role.VET, Role.ADMIN]),
	uploadRecordFiles.array('attachments', 5),
	parseFormDataJson,
	validate(createSchema),
	medicalRecordsController.create
)

MedicalRecordsRouter.put(
	'/:id',
	roleMiddleware([Role.VET, Role.ADMIN]),
	validateId(),
	uploadRecordFiles.array('attachments', 5),
	parseFormDataJson,
	validate(updateSchema),
	medicalRecordsController.update
)

export default MedicalRecordsRouter
