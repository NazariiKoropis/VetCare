import { schedulesService } from '#services/schedules.service.js'

class SchedulesController {
	getAll = async (req, res) => {
		const { vetId } = req.params
		const { schedules, pagination } = await schedulesService.getAllByVet(vetId, req.query)

		res.status(200).json({
			success: true,
			message: 'Veterinarian schedule fetched successfully',
			data: {
				schedules,
				pagination
			}
		})
	}

	create = async (req, res) => {
		const schedule = await schedulesService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'Work shift created successfully',
			data: {
				schedule
			}
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const schedule = await schedulesService.update(id, req.body)

		res.status(200).json({
			success: true,
			message: 'Work shift updated successfully',
			data: {
				schedule
			}
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await schedulesService.delete(id)

		res.status(200).json({
			success: true,
			message: 'Work shift deleted successfully',
			data: null
		})
	}
}

const schedulesController = new SchedulesController()

export { schedulesController }
