// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getTags = async (params = {}) => {
	const response = await apiClient.get('/tags', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const createTag = async (payload) => {
	const response = await apiClient.post('/tags', payload)
	return response.data
}

const updateTag = async (id, payload) => {
	const response = await apiClient.put(
		`/tags/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deleteTag = async (id) => {
	const response = await apiClient.delete(`/tags/${encodeURIComponent(id)}`)
	return response.data
}

const tagsApi = {
	getTags,
	createTag,
	updateTag,
	deleteTag,
}

export { getTags, createTag, updateTag, deleteTag, tagsApi }
