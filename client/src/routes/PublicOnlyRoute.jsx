// External libraries
import { Navigate, Outlet, useLocation } from 'react-router-dom'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { resolvePostAuthRedirect } from '@utils/navigation.js'

// Components
import Spinner from '@ui/Spinner.jsx'

function PublicOnlyRoute({ children }) {
	const location = useLocation()
	const isInitialized = useAuthStore((state) => state.isInitialized)
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const user = useAuthStore((state) => state.user)

	if (!isInitialized) {
		return <Spinner fullScreen size="lg" />
	}

	if (isAuthenticated && user) {
		const redirectTo = resolvePostAuthRedirect(location.state?.from, user.role)

		return (
			<Navigate
				to={redirectTo}
				replace
			/>
		)
	}

	return children ?? <Outlet />
}

export default PublicOnlyRoute
