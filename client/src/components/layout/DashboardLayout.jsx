// External libraries
import { useCallback, useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'

// API & hooks
import { useLogout } from '@hooks/useAuth.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { FOOTER_VARIANTS, HEADER_VARIANTS } from '@constants/layout.js'
import { ROLE_LABELS } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Footer from '@layout/Footer.jsx'
import Header from '@layout/Header.jsx'
import Sidebar from '@layout/Sidebar.jsx'
import ErrorFallback from '@shared/ErrorFallback.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'

function DashboardLayout({ className, children }) {
	const { pathname } = useLocation()
	const navigate = useNavigate()

	const user = useAuthStore(state => state.user)
	const [isSidebarOpen, setIsSidebarOpen] = useState(false)
	const logoutMutation = useLogout()

	const role = user?.role
	const homeRoute = getDefaultRouteByRole(role)

	const roleLabel = ROLE_LABELS[role] || role || ''
	const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
	const displayName = fullName || user?.email || ''

	const handleOpenSidebar = () => {
		setIsSidebarOpen(true)
	}

	const handleCloseSidebar = useCallback(() => {
		setIsSidebarOpen(false)
	}, [])

	const handleLogout = async () => {
		if (logoutMutation.isPending) return

		try {
			await logoutMutation.mutateAsync()
		} catch {
			// Local session and cache are still cleared in useLogout onSettled
		} finally {
			navigate(ROUTES.LOGIN, { replace: true })
		}
	}

	return (
		<div className="flex min-h-screen flex-col bg-page text-ink">
			<Header
				to={homeRoute}
				variant={HEADER_VARIANTS.WORKSPACE}
			>
				<button
					type="button"
					onClick={handleOpenSidebar}
					aria-expanded={isSidebarOpen}
					aria-label="Відкрити меню кабінету"
					className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink transition-colors duration-150 hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 lg:hidden"
				>
					<Menu
						aria-hidden="true"
						className="h-5 w-5"
					/>
				</button>

				{displayName ? (
					<div className="hidden min-w-0 items-center gap-2 sm:flex">
						<div className="max-w-44 min-w-0 text-right">
							<p className="truncate text-sm font-medium text-ink">
								{displayName}
							</p>
							{fullName && user?.email ? (
								<p className="truncate text-xs text-ink-muted">{user.email}</p>
							) : null}
						</div>

						{roleLabel ? (
							<Badge
								variant="primary"
								size="sm"
							>
								{roleLabel}
							</Badge>
						) : null}
					</div>
				) : null}

				<Button
					variant="outline"
					size="sm"
					onClick={handleLogout}
					loading={logoutMutation.isPending}
					disabled={logoutMutation.isPending}
					aria-label="Вийти з акаунта"
				>
					{!logoutMutation.isPending ? (
						<LogOut
							aria-hidden="true"
							className="h-4 w-4 shrink-0"
						/>
					) : null}
					<span className="hidden sm:inline">Вийти</span>
				</Button>
			</Header>

			<div className="flex min-h-0 flex-1">
				<Sidebar
					role={role}
					isOpen={isSidebarOpen}
					onClose={handleCloseSidebar}
				/>

				<main className={cn('min-w-0 flex-1 p-4 sm:p-6 lg:p-8', className)}>
					<ErrorBoundary
						FallbackComponent={ErrorFallback}
						resetKeys={[pathname]}
					>
						{children ?? <Outlet />}
					</ErrorBoundary>
				</main>
			</div>

			<Footer
				to={homeRoute}
				variant={FOOTER_VARIANTS.COMPACT}
			/>
		</div>
	)
}

export default DashboardLayout
