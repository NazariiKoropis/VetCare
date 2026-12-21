// API & hooks
import { apiClient } from '@api/axios.js'

const getAdminStats = async () => {
	const response = await apiClient.get('/admin/stats')
	return response.data
}

const adminApi = {
	getAdminStats,
}

export { getAdminStats, adminApi }
