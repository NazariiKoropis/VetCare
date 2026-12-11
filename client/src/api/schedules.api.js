// API & hooks
import { apiClient } from '@api/axios.js'
import { cleanQueryParams } from '@api/query-params.js'

const getVetSchedules = async (vetId, params = {}) => {
	const response = await apiClient.get(
		`/schedules/${encodeURIComponent(vetId)}`,
		{
			params: cleanQueryParams(params),
		}
	)
	return response.data
}

const createSchedule = async (payload) => {
	const response = await apiClient.post('/schedules', payload)
	return response.data
}

const createBulkSchedules = async (payload) => {
	const response = await apiClient.post('/schedules/bulk', payload)
	return response.data
}

const updateSchedule = async (id, payload) => {
	const response = await apiClient.put(
		`/schedules/${encodeURIComponent(id)}`,
		payload
	)
	return response.data
}

const deleteSchedule = async (id) => {
	const response = await apiClient.delete(
		`/schedules/${encodeURIComponent(id)}`
	)
	return response.data
}

const schedulesApi = {
	getVetSchedules,
	createSchedule,
	createBulkSchedules,
	updateSchedule,
	deleteSchedule,
}

export {
	getVetSchedules,
	createSchedule,
	createBulkSchedules,
	updateSchedule,
	deleteSchedule,
	schedulesApi,
}
