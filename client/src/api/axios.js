import axios from 'axios'
import { env } from '@config/env.js'
import { useAuthStore } from '@store/auth.store.js'

const AUTH_REFRESH_EXCLUDED_PATHS = [
	'/auth/login',
	'/auth/register',
	'/auth/refresh',
	'/auth/logout',
]

const apiClient = axios.create({
	baseURL: env.apiBaseUrl,
	timeout: env.apiTimeoutMs,
	withCredentials: true,
	headers: {
		Accept: 'application/json',
	},
})

const refreshClient = axios.create({
	baseURL: env.apiBaseUrl,
	timeout: env.apiTimeoutMs,
	withCredentials: true,
	headers: {
		Accept: 'application/json',
	},
})

let isRefreshing = false
let pendingQueue = []

const resolveQueue = (error, accessToken = null) => {

	pendingQueue.forEach(({ resolve, reject }) => {
		if (error) {
			reject(error)
		} else {
			resolve(accessToken)
		}
	})

	pendingQueue = []
}

const isAuthExcludedRequest = (url = '') =>
	AUTH_REFRESH_EXCLUDED_PATHS.some((path) => url.includes(path))

apiClient.interceptors.request.use(
	(config) => {
		const { accessToken } = useAuthStore.getState()

		if (accessToken && !config.headers?.Authorization) {
			config.headers = config.headers || {}
			config.headers.Authorization = `Bearer ${accessToken}`
		}

		if (config.data instanceof FormData && config.headers) {
			delete config.headers['Content-Type']
		}

		return config
	},
	(error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error?.config
		const status = error?.response?.status

		if (
			status !== 401 ||
			!originalRequest ||
			originalRequest._retry ||
			isAuthExcludedRequest(originalRequest.url)
		) {
			return Promise.reject(error)
		}

		if (isRefreshing) {

			return new Promise((resolve, reject) => {
				pendingQueue.push({
					resolve: (nextToken) => {
						originalRequest._retry = true
						originalRequest.headers = originalRequest.headers || {}
						if (nextToken) {
							originalRequest.headers.Authorization = `Bearer ${nextToken}`
						}
						resolve(apiClient(originalRequest))
					},
					reject,
				})
			})

		}

		originalRequest._retry = true
		isRefreshing = true

		try {

			const refreshResponse = await refreshClient.get('/auth/refresh')
			const nextAccessToken = refreshResponse?.data?.data?.accessToken ?? null
			const nextUser = refreshResponse?.data?.data?.user ?? null

			if (!nextAccessToken) {
				throw new Error('Missing access token in refresh response')
			}

			const authStore = useAuthStore.getState()

			if (typeof authStore.setSession === 'function') {
				authStore.setSession({
					accessToken: nextAccessToken,
					...(nextUser ? { user: nextUser } : {}),
				})
			} else if (typeof authStore.setAccessToken === 'function') {
				authStore.setAccessToken(nextAccessToken)
			}

			resolveQueue(null, nextAccessToken)

			originalRequest.headers = originalRequest.headers || {}
			originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`
			return apiClient(originalRequest)
		} catch (refreshError) {

			resolveQueue(refreshError, null)

			const authStore = useAuthStore.getState()
			if (typeof authStore.clearSession === 'function') {
				authStore.clearSession()
			} else if (typeof authStore.logout === 'function') {
				authStore.logout()
			}

			return Promise.reject(refreshError)

		} finally {
			isRefreshing = false
		}
	}
)

export { apiClient }
