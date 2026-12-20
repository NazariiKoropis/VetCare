// API & hooks
import { apiClient } from '@api/axios.js'
import { buildFormData } from '@api/form-data.js'
import { cleanQueryParams } from '@api/query-params.js'

const getPets = async (params = {}) => {
	const response = await apiClient.get('/pets', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getMyPets = async (params = {}) => {
	const response = await apiClient.get('/pets/my', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getPetById = async (id) => {
	const response = await apiClient.get(`/pets/${encodeURIComponent(id)}`)
	return response.data
}

const createPet = async (payload = {}, photo = null) => {
	const formData = buildFormData(payload, { photo })
	const response = await apiClient.post('/pets', formData)
	return response.data
}

const updatePet = async (id, payload = {}, photo = null) => {
	const formData = buildFormData(payload, { photo })
	const response = await apiClient.put(
		`/pets/${encodeURIComponent(id)}`,
		formData
	)
	return response.data
}

const deletePet = async (id) => {
	const response = await apiClient.delete(`/pets/${encodeURIComponent(id)}`)
	return response.data
}

const petsApi = {
	getPets,
	getMyPets,
	getPetById,
	createPet,
	updatePet,
	deletePet,
}

export { getPets, getMyPets, getPetById, createPet, updatePet, deletePet, petsApi }
