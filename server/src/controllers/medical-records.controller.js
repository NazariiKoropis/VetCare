import { medicalRecordsService } from '#services/medical-records.service.js'

class MedicalRecordsController {
	getAll = async (req, res) => {
		const { medicalRecords, pagination } = await medicalRecordsService.getAll(req.user, req.query)

		res.status(200).json({
			success: true,
			message: 'Medical records fetched successfully',
			data: {
				medicalRecords,
				pagination
			}
		})
	}

	getById = async (req, res) => {
		const { id } = req.params
		const medicalRecord = await medicalRecordsService.getById(req.user, id)

		res.status(200).json({
			success: true,
			message: 'Medical record fetched successfully',
			data: {
				medicalRecord
			}
		})
	}

	getAttachment = async (req, res, next) => {
		const { filename } = req.params
		const filePath = await medicalRecordsService.getAttachmentPath(req.user, filename)

		res.sendFile(filePath, (err) => {
			if (err && !res.headersSent) {
				next(err)
			}
		})
	}

	create = async (req, res) => {
		const medicalRecord = await medicalRecordsService.create(req.user, req.body, req.files)

		res.status(201).json({
			success: true,
			message: 'Medical record created successfully',
			data: {
				medicalRecord
			}
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const medicalRecord = await medicalRecordsService.update(req.user, id, req.body, req.files)

		res.status(200).json({
			success: true,
			message: 'Medical record updated successfully',
			data: {
				medicalRecord
			}
		})
	}
}

const medicalRecordsController = new MedicalRecordsController()

export { medicalRecordsController }
