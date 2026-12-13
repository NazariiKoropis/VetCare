// External libraries
import { create } from 'zustand'

// API & hooks
import { apiClient, refreshSession } from '@api/axios.js'

// Constants, config & utils
import { clearQueryCache } from '@config/query-client.js'

const initialState = {
	user: null,
	accessToken: null,
	isAuthenticated: false,
	isInitialized: false,
}

const useAuthStore = create((set, get) => ({
	...initialState,

	setSession: ({ user, accessToken }) => {
		const previousUserId = get().user?.id
		const nextUserId = user !== undefined ? user?.id : previousUserId

		if (previousUserId && nextUserId && previousUserId !== nextUserId) {
			clearQueryCache()
		}

		set((state) => {
			const newUser = user !== undefined ? user : state.user
			const newToken =
				accessToken !== undefined ? accessToken : state.accessToken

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
		const hadActiveState = Boolean(
			get().isAuthenticated || get().user || get().accessToken
		)

		set({
			user: null,
			accessToken: null,
			isAuthenticated: false,
			isInitialized: true,
		})

		if (hadActiveState) {
			clearQueryCache()
		}
	},

	initSession: async () => {
		try {
			const { user } = await refreshSession()
			return user
		} catch {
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
			clearQueryCache()
		}
	},
}))

export { useAuthStore }
