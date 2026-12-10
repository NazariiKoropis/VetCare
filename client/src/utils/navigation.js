// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

const ROLE_DEFAULT_ROUTES = {
	[ROLES.CLIENT]: ROUTES.CLIENT.ROOT,
	[ROLES.VET]: ROUTES.VET.ROOT,
	[ROLES.ADMIN]: ROUTES.ADMIN.ROOT,
}

const AUTH_ONLY_PATHS = [ROUTES.LOGIN, ROUTES.REGISTER]

const matchesPrefix = (pathname, prefix) =>
	pathname === prefix || pathname.startsWith(`${prefix}/`)

const getDefaultRouteByRole = (role) => {
	return ROLE_DEFAULT_ROUTES[role] || ROUTES.HOME
}

const isSafeInternalPath = (pathname) => {
	if (typeof pathname !== 'string' || pathname.length === 0) return false
	if (!pathname.startsWith('/') || pathname.startsWith('//')) return false

	return !AUTH_ONLY_PATHS.some((authPath) => matchesPrefix(pathname, authPath))
}

const isPathAllowedForRole = (pathname, role) => {
	const matchedRoleEntries = Object.entries(ROLE_DEFAULT_ROUTES).filter(
		([, zoneRoot]) => matchesPrefix(pathname, zoneRoot)
	)

	if (matchedRoleEntries.length > 0) {
		return matchedRoleEntries.some(([allowedRole]) => allowedRole === role)
	}

	return pathname !== ROUTES.HOME
}

const resolvePostAuthRedirect = (fromLocation, role) => {
	const fallbackRoute = getDefaultRouteByRole(role)
	const pathname = fromLocation?.pathname

	if (!isSafeInternalPath(pathname) || !isPathAllowedForRole(pathname, role)) {
		return fallbackRoute
	}

	const rawSearch =
		typeof fromLocation?.search === 'string' ? fromLocation.search : ''
	const normalizedSearch =
		rawSearch && !rawSearch.startsWith('?') ? `?${rawSearch}` : rawSearch

	return `${pathname}${normalizedSearch}`
}

export { getDefaultRouteByRole, resolvePostAuthRedirect }
