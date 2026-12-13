// External libraries
import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'
import { useBookingStore } from '@store/booking.store.js'
import { applyThemeToDom, useThemeStore } from '@store/theme.store.js'

// Constants, config & utils
import { clearQueryCache, queryClient } from '@config/query-client.js'

// Components
import Spinner from '@ui/Spinner.jsx'

let sessionBootstrapPromise = null

function AppProviders({ children }) {
	const theme = useThemeStore(state => state.theme)
	const isInitialized = useAuthStore(state => state.isInitialized)
	const initSession = useAuthStore(state => state.initSession)

	useEffect(() => {
		applyThemeToDom(theme)
	}, [theme])

	useEffect(() => {
		const unsubscribe = useAuthStore.subscribe((state, prevState) => {
			if (prevState.isAuthenticated && !state.isAuthenticated) {
				clearQueryCache()
				useBookingStore.getState().resetBooking()
			}
		})

		return unsubscribe
	}, [])

	useEffect(() => {
		if (isInitialized) return

		if (!sessionBootstrapPromise) {
			sessionBootstrapPromise = initSession().finally(() => {
				sessionBootstrapPromise = null
			})
		}
	}, [initSession, isInitialized])

	return (
		<QueryClientProvider client={queryClient}>
			{isInitialized ? (
				children
			) : (
				<Spinner
					fullScreen
					size="lg"
				/>
			)}
			<Toaster
				position="top-right"
				toastOptions={{
					duration: 4000,
					style: {
						background: 'var(--bg-surface)',
						color: 'var(--text-primary)',
						border: '1px solid var(--border-subtle)'
					}
				}}
			/>
		</QueryClientProvider>
	)
}

export default AppProviders
