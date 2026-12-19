// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getPetSpecies = async (params = {}) => {
	const response = await apiClient.get('/pet-species', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const createPetSpecies = async (payload) => {
	const response = await apiClient.post('/pet-species', payload)
	return response.data
}

const updatePetSpecies = async (id, payload) => {
	const response = await apiClient.put(
		`/pet-species/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deletePetSpecies = async (id) => {
	const response = await apiClient.delete(
		`/pet-species/${encodeURIComponent(id)}`
	)
	return response.data
}

const petSpeciesApi = {
	getPetSpecies,
	createPetSpecies,
	updatePetSpecies,
	deletePetSpecies,
}

export {
	getPetSpecies,
	createPetSpecies,
	updatePetSpecies,
	deletePetSpecies,
	petSpeciesApi,
}
