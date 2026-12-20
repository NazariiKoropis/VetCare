import { vetsService } from '#services/vets.service.js'

class VetsController {
	getAll = async (req, res) => {
		const { vets, pagination } = await vetsService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Veterinarians fetched successfully',
			data: {
				vets,
				pagination
			}
		})
	}

	getVetById = async (req, res) => {
		const { id } = req.params
		const vet = await vetsService.getVetById(id)

		res.status(200).json({
			success: true,
			message: 'Veterinarian profile fetched successfully',
			data: {
				vet
			}
		})
	}

	create = async (req, res) => {
		const vet = await vetsService.create(req.body, req.file)

		res.status(201).json({
			success: true,
			message: 'Veterinarian created successfully',
			data: {
				vet
			}
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const vet = await vetsService.update(id, req.body, req.file)

		res.status(200).json({
			success: true,
			message: 'Veterinarian profile updated successfully',
			data: {
				vet
			}
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await vetsService.delete(id, req.user)

		res.status(200).json({
			success: true,
			message: 'Veterinarian deleted successfully',
			data: null
		})
	}
}

const vetsController = new VetsController()

export { vetsController }
