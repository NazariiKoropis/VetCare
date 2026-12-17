// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getServiceCategories = async (params = {}) => {
	const response = await apiClient.get('/service-categories', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const createServiceCategory = async (payload) => {
	const response = await apiClient.post('/service-categories', payload)
	return response.data
}

const updateServiceCategory = async (id, payload) => {
	const response = await apiClient.put(
		`/service-categories/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deleteServiceCategory = async (id) => {
	const response = await apiClient.delete(
		`/service-categories/${encodeURIComponent(id)}`
	)
	return response.data
}

const serviceCategoriesApi = {
	getServiceCategories,
	createServiceCategory,
	updateServiceCategory,
	deleteServiceCategory,
}

export {
	getServiceCategories,
	createServiceCategory,
	updateServiceCategory,
	deleteServiceCategory,
	serviceCategoriesApi,
}
