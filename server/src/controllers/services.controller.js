import { servicesService } from '#services/services.service.js'

class ServicesController {
	getAll = async (req, res) => {
		const { services, pagination } = await servicesService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Services fetched successfully',
			data: {
				services,
				pagination
			}
		})
	}

	getById = async (req, res) => {
		const { id } = req.params
		const service = await servicesService.getById(id)

		res.status(200).json({
			success: true,
			message: 'Service fetched successfully',
			data: { service }
		})

	}

	create = async (req, res) => {
		const service = await servicesService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'Service created successfully',
			data: { service }
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const service = await servicesService.update(id, req.body)

		res.status(200).json({
			success: true,
			message: 'Service updated successfully',
			data: { service }
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await servicesService.delete(id)

		res.status(200).json({
			success: true,
			message: 'Service deleted successfully',
			data: null
		})

	}
}

const servicesController = new ServicesController()

export { servicesController }
