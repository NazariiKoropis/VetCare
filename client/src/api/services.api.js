// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getServices = async (params = {}) => {
	const response = await apiClient.get('/services', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getServiceById = async (id) => {
	const response = await apiClient.get(`/services/${encodeURIComponent(id)}`)
	return response.data
}

const createService = async (payload) => {
	const response = await apiClient.post('/services', payload)
	return response.data
}

const updateService = async (id, payload) => {
	const response = await apiClient.put(
		`/services/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deleteService = async (id) => {
	const response = await apiClient.delete(`/services/${encodeURIComponent(id)}`)
	return response.data
}

const servicesApi = {
	getServices,
	getServiceById,
	createService,
	updateService,
	deleteService,
}

export {
	getServices,
	getServiceById,
	createService,
	updateService,
	deleteService,
	servicesApi,
}
