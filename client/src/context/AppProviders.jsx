import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

import { useAuthStore } from '@store/auth.store.js'
import { useThemeStore } from '@store/theme.store.js'

import Spinner from '@ui/Spinner.jsx'

const createQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: {
				retry: 1,
				refetchOnWindowFocus: false,
			},
			mutations: {
				retry: 0,
			},
		},
	})

let sessionBootstrapPromise = null

function AppProviders({ children }) {
	const [queryClient] = useState(createQueryClient)

	const theme = useThemeStore((state) => state.theme)
	const isInitialized = useAuthStore((state) => state.isInitialized)
	const initSession = useAuthStore((state) => state.initSession)

	useEffect(() => {
		if (typeof document === 'undefined') return

		document.documentElement.setAttribute('data-theme', theme)
		document.documentElement.classList.toggle('dark', theme === 'dark')
	}, [theme])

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
			{isInitialized ? children : <Spinner fullScreen size="lg" />}
			<Toaster
				position="top-right"
				toastOptions={{
					duration: 4000,
					style: {
						background: 'var(--bg-surface)',
						color: 'var(--text-primary)',
						border: '1px solid var(--border-subtle)',
					},
				}}
			/>
		</QueryClientProvider>
	)
}

export default AppProviders
