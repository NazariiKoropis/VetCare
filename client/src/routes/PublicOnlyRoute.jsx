import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuthStore } from '@store/auth.store.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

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
		const redirectTo =
			location.state?.from?.pathname || getDefaultRouteByRole(user.role)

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
