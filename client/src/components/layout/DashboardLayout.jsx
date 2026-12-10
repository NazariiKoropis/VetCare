// External libraries
import { Outlet } from 'react-router-dom'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { FOOTER_VARIANTS, HEADER_VARIANTS } from '@constants/layout.js'
import { cn } from '@utils/cn.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Footer from '@layout/Footer.jsx'
import Header from '@layout/Header.jsx'

function DashboardLayout({ className, children }) {
	const role = useAuthStore((state) => state.user?.role)
	const homeRoute = getDefaultRouteByRole(role)

	return (
		<div className="flex min-h-screen bg-page text-ink">
			<div className="flex min-w-0 flex-1 flex-col">
				<Header
					to={homeRoute}
					variant={HEADER_VARIANTS.WORKSPACE}
				/>
				<main className={cn('flex-1 p-4 sm:p-6 lg:p-8', className)}>
					{children ?? <Outlet />}
				</main>
				<Footer
					to={homeRoute}
					variant={FOOTER_VARIANTS.COMPACT}
				/>
			</div>
		</div>
	)
}

export default DashboardLayout
