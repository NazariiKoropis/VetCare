// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getReviews = async (params = {}) => {
	const response = await apiClient.get('/reviews', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getVetReviews = async (vetId, params = {}) => {
	const response = await apiClient.get(
		`/reviews/${encodeURIComponent(vetId)}`,
		{
			params: cleanQueryParams(params),
		}
	)
	return response.data
}

const getMyReviews = async (params = {}) => {
	const response = await apiClient.get('/reviews/my', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const createReview = async (payload) => {
	const response = await apiClient.post('/reviews', payload)
	return response.data
}

const updateReview = async (id, payload) => {
	const response = await apiClient.put(
		`/reviews/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deleteReview = async (id) => {
	const response = await apiClient.delete(`/reviews/${encodeURIComponent(id)}`)
	return response.data
}

const reviewsApi = {
	getReviews,
	getVetReviews,
	getMyReviews,
	createReview,
	updateReview,
	deleteReview,
}

export {
	getReviews,
	getVetReviews,
	getMyReviews,
	createReview,
	updateReview,
	deleteReview,
	reviewsApi,
}
