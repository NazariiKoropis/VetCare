// External libraries
import { create } from 'zustand'

// API & hooks
import { logout as logoutRequest } from '@api/auth.api.js'
import { refreshSession } from '@api/axios.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { clearQueryCache } from '@config/query-client.js'

const initialState = {
	user: null,
	accessToken: null,
	isAuthenticated: false,
	isInitialized: false,
}

const resetClientUserCaches = () => {
	clearQueryCache()
	useBookingStore.getState().resetBooking()
}

const useAuthStore = create((set, get) => ({
	...initialState,

	setSession: ({ user, accessToken }) => {
		const previousUserId = get().user?.id
		const nextUserId = user !== undefined ? user?.id : previousUserId

		if (previousUserId && nextUserId && previousUserId !== nextUserId) {
			resetClientUserCaches()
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
			resetClientUserCaches()
		} else {
			useBookingStore.getState().resetBooking()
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
			await logoutRequest()
		} catch {
			// Ignore network/401 errors on logout and clear local session anyway
		} finally {
			get().clearSession()
			resetClientUserCaches()
		}
	},
}))

export { useAuthStore }
