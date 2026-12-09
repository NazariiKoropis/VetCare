import { create } from 'zustand'
import { apiClient } from '@api/axios.js'

const initialState = {
	user: null,
	accessToken: null,
	isAuthenticated: false,
	isInitialized: false,
}

const useAuthStore = create((set, get) => ({
	...initialState,

	setSession: ({ user, accessToken }) => {
		set((state) => {
			const newUser = user !== undefined ? user : state.user
			const newToken = accessToken !== undefined ? accessToken : state.accessToken

			return {
				user: newUser,
				accessToken: newToken,
				isAuthenticated: Boolean(newUser && newToken),
				isInitialized: true,
			}
		})
	},

	setAccessToken: (accessToken) => {
		set((state) => ({
			accessToken,
			isAuthenticated: Boolean(state.user && accessToken),
		}))
	},

	updateUser: (newData) => {
		set((state) => ({
			user: state.user ? { ...state.user, ...newData } : null,
		}))
	},

	clearSession: () => {
		set({
			user: null,
			accessToken: null,
			isAuthenticated: false,
			isInitialized: true,
		})
	},

	initSession: async () => {
		try {
			const refreshResponse = await apiClient.get('/auth/refresh')
			const { user, accessToken } = refreshResponse?.data?.data || {}

			if (!user || !accessToken) {
				get().clearSession()
				return null
			}

			get().setSession({ user, accessToken })
			return user
		} catch {
			get().clearSession()
			return null
		}
	},

	logout: async () => {
		try {
			await apiClient.post('/auth/logout')
		} catch {
			// Ignore network/401 errors on logout and clear local session anyway
		} finally {
			get().clearSession()
		}
	},
}))

export { useAuthStore }
