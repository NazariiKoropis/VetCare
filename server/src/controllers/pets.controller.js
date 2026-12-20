import { petsService } from '#services/pets.service.js'

class PetsController {
	getAll = async (req, res) => {
		const { pets, pagination } = await petsService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Pets fetched successfully',
			data: {
				pets,
				pagination
			}
		})
	}

	getAllMyPets = async (req, res) => {
		const { pets, pagination } = await petsService.getAllMyPets(req.user.id, req.query)

		res.status(200).json({
			success: true,
			message: 'My pets fetched successfully',
			data: {
				pets,
				pagination
			}
		})
	}

	getPetById = async (req, res) => {
		const { id } = req.params
		const pet = await petsService.getPetById(id, req.user)

		res.status(200).json({
			success: true,
			message: 'Pet profile fetched successfully',
			data: {
				pet
			}
		})
	}

	create = async (req, res) => {
		const pet = await petsService.create(req.user.id, req.body, req.file)

		res.status(201).json({
			success: true,
			message: 'Pet profile created successfully',
			data: {
				pet
			}
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const pet = await petsService.update(id, req.body, req.user, req.file)

		res.status(200).json({
			success: true,
			message: 'Pet profile updated successfully',
			data: {
				pet
			}
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await petsService.delete(id, req.user)

		res.status(200).json({
			success: true,
			message: 'Pet profile deleted successfully',
			data: null
		})
	}
}

const petsController = new PetsController()

export { petsController }
