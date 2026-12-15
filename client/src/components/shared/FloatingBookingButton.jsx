// External libraries
import { Link, useLocation } from 'react-router-dom'
import { CalendarPlus } from 'lucide-react'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

const HIDDEN_ROUTE_PREFIXES = [
	ROUTES.VETS,
	ROUTES.CLIENT.BOOKING,
	ROUTES.LOGIN,
	ROUTES.REGISTER,
	ROUTES.VET.ROOT,
	ROUTES.ADMIN.ROOT,
]

const isHiddenPath = (pathname) =>
	HIDDEN_ROUTE_PREFIXES.some((prefix) => {
		if (prefix === ROUTES.VETS) {
			return pathname === ROUTES.VETS
		}

		return pathname === prefix || pathname.startsWith(`${prefix}/`)
	})

function FloatingBookingButton({ className }) {
	const { pathname } = useLocation()
	const userRole = useAuthStore((state) => state.user?.role)

	if (
		userRole === ROLES.VET ||
		userRole === ROLES.ADMIN ||
		isHiddenPath(pathname)
	) {
		return null
	}

	return (
		<Link
			to={ROUTES.VETS}
			className={cn(
				'fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg transition duration-150 hover:bg-primary-hover active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:hidden',
				className
			)}
		>
			<CalendarPlus
				aria-hidden="true"
				className="h-4 w-4 shrink-0"
			/>
			<span>Записатися</span>
		</Link>
	)
}

export default FloatingBookingButton
