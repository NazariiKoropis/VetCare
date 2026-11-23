import { appointmentsService } from '#services/appointments.service.js'

class AppointmentsController {
	getAvailableSlots = async (req, res) => {
		const slots = await appointmentsService.getAvailableSlots(req.query)

		res.status(200).json({
			success: true,
			message: 'Available slots fetched successfully',
			data: {
				slots
			}
		})
	}

	getAll = async (req, res) => {
		const { appointments, pagination } = await appointmentsService.getAll(req.user, req.query)

		res.status(200).json({
			success: true,
			message: 'Appointments fetched successfully',
			data: {
				appointments,
				pagination
			}
		})
	}

	getById = async (req, res) => {
		const { id } = req.params
		const appointment = await appointmentsService.getById(req.user, id)

		res.status(200).json({
			success: true,
			message: 'Appointment fetched successfully',
			data: {
				appointment
			}
		})
	}

	create = async (req, res) => {
		const appointment = await appointmentsService.create(req.user, req.body)

		res.status(201).json({
			success: true,
			message: 'Appointment booked successfully',
			data: {
				appointment
			}
		})
	}

	updateStatus = async (req, res) => {
		const { id } = req.params
		const { status } = req.body
		const appointment = await appointmentsService.updateStatus(req.user, id, status)

		res.status(200).json({
			success: true,
			message: 'Appointment status updated successfully',
			data: {
				appointment
			}
		})
	}
}

const appointmentsController = new AppointmentsController()

export { appointmentsController }
