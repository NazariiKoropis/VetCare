import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

const ROLE_DEFAULT_ROUTES = {
	[ROLES.CLIENT]: ROUTES.CLIENT.ROOT,
	[ROLES.VET]: ROUTES.VET.ROOT,
	[ROLES.ADMIN]: ROUTES.ADMIN.ROOT,
}

const getDefaultRouteByRole = (role) => {
	return ROLE_DEFAULT_ROUTES[role] || ROUTES.HOME
}

export { getDefaultRouteByRole }
