// External libraries
import { ErrorBoundary } from 'react-error-boundary'

// State & schemas
import AppProviders from '@context/AppProviders.jsx'

// Components
import ErrorFallback from '@shared/ErrorFallback.jsx'
import AppRouter from '@routes/AppRouter.jsx'

function App() {
	return (
		<ErrorBoundary FallbackComponent={ErrorFallback}>
			<AppProviders>
				<AppRouter />
			</AppProviders>
		</ErrorBoundary>
	)
}

export default App
