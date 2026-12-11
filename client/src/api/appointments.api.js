// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getAvailableSlots = async (params = {}) => {
	const response = await apiClient.get('/appointments/available-slots', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getAppointments = async (params = {}) => {
	const response = await apiClient.get('/appointments', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getAppointmentById = async (id) => {
	const response = await apiClient.get(
		`/appointments/${encodeURIComponent(id)}`
	)
	return response.data
}

const createAppointment = async (payload) => {
	const response = await apiClient.post('/appointments', payload)
	return response.data
}

const updateAppointmentStatus = async (id, statusOrPayload) => {
	const body =
		typeof statusOrPayload === 'string'
			? { status: statusOrPayload }
			: statusOrPayload

	const response = await apiClient.patch(
		`/appointments/${encodeURIComponent(id)}/status`,
		body
	)
	return response.data
}

const appointmentsApi = {
	getAvailableSlots,
	getAppointments,
	getAppointmentById,
	createAppointment,
	updateAppointmentStatus,
}

export {
	getAvailableSlots,
	getAppointments,
	getAppointmentById,
	createAppointment,
	updateAppointmentStatus,
	appointmentsApi,
}
