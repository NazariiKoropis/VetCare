import { petSpeciesService } from '#services/pet-species.service.js'

class PetSpeciesController {
	getAll = async (req, res) => {
		const { petSpecies, pagination } = await petSpeciesService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Pet species fetched successfully',
			data: {
				petSpecies,
				pagination
			}
		})
	}

	create = async (req, res) => {
		const petSpecies = await petSpeciesService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'Pet species created successfully',
			data: { petSpecies }
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const petSpecies = await petSpeciesService.update(id, req.body)

		res.status(200).json({
			success: true,
			message: 'Pet species updated successfully',
			data: { petSpecies }
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await petSpeciesService.delete(id)

		res.status(200).json({
			success: true,
			message: 'Pet species deleted successfully',
			data: null
		})
	}
}

const petSpeciesController = new PetSpeciesController()

export { petSpeciesController }
