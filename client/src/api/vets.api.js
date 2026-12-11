// API & hooks
import { apiClient } from '@api/axios.js'
import { buildFormData } from '@api/form-data.js'
import { cleanQueryParams } from '@api/query-params.js'

const getVets = async (params = {}) => {
	const response = await apiClient.get('/vets', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getVetById = async (id) => {
	const response = await apiClient.get(`/vets/${encodeURIComponent(id)}`)
	return response.data
}

const createVet = async (payload = {}, photo = null) => {
	const formData = buildFormData(payload, { photo })
	const response = await apiClient.post('/vets', formData)
	return response.data
}

const updateVet = async (id, payload = {}, photo = null) => {
	const formData = buildFormData(payload, { photo })
	const response = await apiClient.put(
		`/vets/${encodeURIComponent(id)}`,
		formData
	)
	return response.data
}

const deleteVet = async (id) => {
	const response = await apiClient.delete(`/vets/${encodeURIComponent(id)}`)
	return response.data
}

const vetsApi = {
	getVets,
	getVetById,
	createVet,
	updateVet,
	deleteVet,
}

export { getVets, getVetById, createVet, updateVet, deleteVet, vetsApi }
