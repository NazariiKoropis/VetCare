import { serviceCategoriesService } from '#services/service-categories.service.js'

class ServiceCategoriesController {
	getAll = async (req, res) => {
		const { serviceCategories, pagination } = await serviceCategoriesService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Service categories fetched successfully',
			data: {
				serviceCategories,
				pagination
			}
		})
	}

	create = async (req, res) => {
		const serviceCategory = await serviceCategoriesService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'Service category created successfully',
			data: { serviceCategory }
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const serviceCategory = await serviceCategoriesService.update(id, req.body)

		res.status(200).json({
			success: true,
			message: 'Service category updated successfully',
			data: { serviceCategory }
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await serviceCategoriesService.delete(id)

		res.status(200).json({
			success: true,
			message: 'Service category deleted successfully',
			data: null
		})
	}
}

const serviceCategoriesController = new ServiceCategoriesController()

export { serviceCategoriesController }
