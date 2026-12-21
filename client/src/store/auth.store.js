// External libraries
import { create } from 'zustand'

// API & hooks
import { logout as logoutRequest } from '@api/auth.api.js'
import { refreshSession } from '@api/axios.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { clearQueryCache } from '@config/query-client.js'
import { COOKIE_KEYS } from '@constants/storage.js'

const hasSessionHintCookie = () => {
	if (typeof document === 'undefined') return false
	return document.cookie
		.split(';')
		.some((entry) => entry.trim().startsWith(`${COOKIE_KEYS.SESSION_HINT}=`))
}

const setSessionHintCookie = () => {
	if (typeof document === 'undefined') return
	document.cookie = `${COOKIE_KEYS.SESSION_HINT}=1; path=/; SameSite=Lax`
}

const clearSessionHintCookie = () => {
	if (typeof document === 'undefined') return
	document.cookie = `${COOKIE_KEYS.SESSION_HINT}=; Max-Age=0; path=/; SameSite=Lax`
}

const initialState = {
	user: null,
	accessToken: null,
	isAuthenticated: false,
	isInitialized: !hasSessionHintCookie(),
}

const resetClientUserCaches = () => {
	clearQueryCache()
	useBookingStore.getState().resetBooking()
}

const useAuthStore = create((set, get) => ({
	...initialState,

	setSession: ({ user, accessToken }) => {
		const previousUserId = get().user?.id
		const wasAuthenticated = get().isAuthenticated
		const nextUser = user !== undefined ? user : get().user
		const nextToken =
			accessToken !== undefined ? accessToken : get().accessToken
		const nextUserId = nextUser?.id
		const willBeAuthenticated = Boolean(nextUser && nextToken)

		if (
			(previousUserId && nextUserId && previousUserId !== nextUserId) ||
			(wasAuthenticated && !willBeAuthenticated)
		) {
			resetClientUserCaches()
		}

		if (willBeAuthenticated) {
			setSessionHintCookie()
		} else {
			clearSessionHintCookie()
		}

		set({
			user: nextUser,
			accessToken: nextToken,
			isAuthenticated: willBeAuthenticated,
			isInitialized: true,
		})
	},

	setAccessToken: (accessToken) => {
		const wasAuthenticated = get().isAuthenticated
		const willBeAuthenticated = Boolean(get().user && accessToken)

		if (wasAuthenticated && !willBeAuthenticated) {
			resetClientUserCaches()
		}

		set({
			accessToken,
			isAuthenticated: willBeAuthenticated,
		})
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

		clearSessionHintCookie()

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
		if (!hasSessionHintCookie()) {
			set({ isInitialized: true })
			return null
		}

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
		}
	},
}))

export { useAuthStore }
