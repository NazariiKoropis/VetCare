// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getUsers = async (params = {}) => {
	const response = await apiClient.get('/users', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const createUser = async (payload) => {
	const response = await apiClient.post('/users', payload)
	return response.data
}

const updateUserRole = async (id, payload) => {
	const response = await apiClient.patch(
		`/users/${encodeURIComponent(id)}/role`,
		payload
	)
	return response.data
}

const usersApi = {
	getUsers,
	createUser,
	updateUserRole,
}

export { getUsers, createUser, updateUserRole, usersApi }