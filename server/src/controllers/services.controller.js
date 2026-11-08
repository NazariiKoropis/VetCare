import { servicesService } from '#services/services.service.js'

class ServiceController {
	getAll = async (req, res) => {
		const services = await servicesService.getAll()
		res.status(200).json({ services })
	}

	getById = async (req, res) => {

	}

	create = async (req, res) => {

	}

	update = async (req, res) => {

	}

	delete = async (req, res) => {

	}
}

export const serviceController = new ServiceController()
