// External libraries
import { Navigate, Outlet, useLocation } from 'react-router-dom'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Spinner from '@ui/Spinner.jsx'

function ProtectedRoute({ allowedRoles = [], children }) {
	const location = useLocation()
	const isInitialized = useAuthStore((state) => state.isInitialized)
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const user = useAuthStore((state) => state.user)

	if (!isInitialized) {
		return <Spinner fullScreen size="lg" />
	}

	if (!isAuthenticated || !user) {
		return (
			<Navigate
				to={ROUTES.LOGIN}
				state={{ from: location }}
				replace
			/>
		)
	}

	if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
		return (
			<Navigate
				to={getDefaultRouteByRole(user.role)}
				replace
			/>
		)
	}

	return children ?? <Outlet />
}

export default ProtectedRoute
