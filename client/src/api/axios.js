// External libraries
import axios from 'axios'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { env } from '@config/env.js'

const AUTH_REFRESH_EXCLUDED_PATHS = [
	'/auth/login',
	'/auth/registration',
	'/auth/register',
	'/auth/refresh',
	'/auth/logout',
	'/auth/password',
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

const isAuthExcludedRequest = (url = '') => {
	const cleanPath = String(url).split('?')[0].replace(/\/+$/, '')

	return AUTH_REFRESH_EXCLUDED_PATHS.some(
		(excludedPath) =>
			cleanPath === excludedPath || cleanPath.endsWith(excludedPath)
	)
}

let refreshPromise = null

const refreshSession = () => {
	if (refreshPromise) {
		return refreshPromise
	}

	refreshPromise = (async () => {
		try {
			const refreshResponse = await refreshClient.get('/auth/refresh')
			const nextAccessToken = refreshResponse?.data?.data?.accessToken ?? null
			const nextUser = refreshResponse?.data?.data?.user ?? null
			const authStore = useAuthStore.getState()
			const resolvedUser = nextUser ?? authStore.user

			if (!nextAccessToken || !resolvedUser) {
				throw new Error('Incomplete session payload in refresh response')
			}

			authStore.setSession({
				user: resolvedUser,
				accessToken: nextAccessToken,
			})

			return {
				user: resolvedUser,
				accessToken: nextAccessToken,
			}
		} catch (refreshError) {
			const authStore = useAuthStore.getState()
			if (typeof authStore.clearSession === 'function') {
				authStore.clearSession()
			}

			throw refreshError
		} finally {
			refreshPromise = null
		}
	})()

	return refreshPromise
}

apiClient.interceptors.request.use(
	(config) => {
		const { accessToken } = useAuthStore.getState()

		if (accessToken && !config.headers?.Authorization) {
			config.headers = config.headers || {}
			config.headers.Authorization = `Bearer ${accessToken}`
		}

		if (config.data instanceof FormData && config.headers) {
			if (typeof config.headers.delete === 'function') {
				config.headers.delete('Content-Type')
			} else {
				delete config.headers['Content-Type']
				delete config.headers['content-type']
			}
		}

		return config
	},
	(error) => Promise.reject(error)
)

const unwrapBlobErrorData = async (error) => {
	const responseData = error?.response?.data

	if (
		typeof Blob !== 'undefined' &&
		responseData instanceof Blob &&
		typeof responseData.type === 'string' &&
		responseData.type.toLowerCase().includes('application/json')
	) {
		try {
			const rawText = await responseData.text()
			error.response.data = JSON.parse(rawText)
		} catch {
			// Preserve original Blob if parsing fails
		}
	}

	return error
}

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
			return Promise.reject(await unwrapBlobErrorData(error))
		}

		originalRequest._retry = true

		try {
			const { accessToken } = await refreshSession()

			originalRequest.headers = originalRequest.headers || {}
			originalRequest.headers.Authorization = `Bearer ${accessToken}`

			return apiClient(originalRequest)
		} catch (refreshError) {
			return Promise.reject(await unwrapBlobErrorData(refreshError))
		}
	}
)

export { apiClient, refreshSession }
