// API & hooks
import { apiClient } from '@api/axios.js'

const login = async (credentials) => {
	const response = await apiClient.post('/auth/login', credentials)
	return response.data
}

const register = async (payload) => {
	const response = await apiClient.post('/auth/registration', payload)
	return response.data
}

const logout = async () => {
	const response = await apiClient.post('/auth/logout')
	return response.data
}

const logoutAll = async () => {
	const response = await apiClient.post('/auth/logout-all')
	return response.data
}

const getMe = async () => {
	const response = await apiClient.get('/auth/me')
	return response.data
}

const updateMe = async (payload) => {
	const response = await apiClient.patch('/auth/me', payload)
	return response.data
}

const changePassword = async (payload) => {
	const response = await apiClient.patch('/auth/password', payload)
	return response.data
}

const getSessions = async () => {
	const response = await apiClient.get('/auth/sessions')
	return response.data
}

const revokeSession = async (id) => {
	const response = await apiClient.delete(
		`/auth/sessions/${encodeURIComponent(id)}`
	)
	return response.data
}

const authApi = {
	login,
	register,
	logout,
	logoutAll,
	getMe,
	updateMe,
	changePassword,
	getSessions,
	revokeSession,
}

export {
	login,
	register,
	logout,
	logoutAll,
	getMe,
	updateMe,
	changePassword,
	getSessions,
	revokeSession,
	authApi,
}
