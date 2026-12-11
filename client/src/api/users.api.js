// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getUsers = async (params = {}) => {
	const response = await apiClient.get('/users', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const usersApi = {
	getUsers,
}

export { getUsers, usersApi }
