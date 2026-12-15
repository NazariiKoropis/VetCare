// External libraries
import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronRight, Menu, X } from 'lucide-react'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { HEADER_VARIANTS } from '@constants/layout.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Logo from '@shared/Logo.jsx'
import ThemeToggle from '@shared/ThemeToggle.jsx'

const PUBLIC_NAVIGATION = [
	{ to: ROUTES.SERVICES, label: 'Послуги' },
	{ to: ROUTES.VETS, label: 'Лікарі' },
	{ to: ROUTES.ABOUT_US, label: 'Про нас' }
]

function Header({
	className,
	to = ROUTES.HOME,
	variant = HEADER_VARIANTS.PUBLIC,
	logoLabel,
	children
}) {
	const { pathname } = useLocation()
	const isAuthenticated = useAuthStore(state => state.isAuthenticated)
	const userRole = useAuthStore(state => state.user?.role)

	const [openedPath, setOpenedPath] = useState(null)
	const headerRef = useRef(null)
	const mobileMenuId = useId()

	const isWorkspace = variant === HEADER_VARIANTS.WORKSPACE
	const isMobileMenuOpen = !isWorkspace && openedPath === pathname

	const resolvedLogoLabel =
		logoLabel ||
		(isWorkspace ? 'VetCare — До кабінету' : 'VetCare — На головну')

	const hasAccountRoute = Boolean(isAuthenticated && userRole)
	const accountTarget = hasAccountRoute
		? getDefaultRouteByRole(userRole)
		: ROUTES.LOGIN
	const accountLabel = hasAccountRoute ? 'Кабінет' : 'Увійти'

	const handleToggleMobileMenu = () => {
		setOpenedPath(prev => (prev === pathname ? null : pathname))
	}

	const handleCloseMobileMenu = () => {
		setOpenedPath(null)
	}

	useEffect(() => {
		if (!isMobileMenuOpen) return undefined

		const handleKeyDown = event => {
			if (event.key === 'Escape') {
				setOpenedPath(null)
			}
		}

		const handlePointerDown = event => {
			if (!headerRef.current?.contains(event.target)) {
				setOpenedPath(null)
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		document.addEventListener('pointerdown', handlePointerDown)

		return () => {
			document.removeEventListener('keydown', handleKeyDown)
			document.removeEventListener('pointerdown', handlePointerDown)
		}
	}, [isMobileMenuOpen])

	return (
		<header
			ref={headerRef}
			className={cn(
				'sticky top-0 z-30 border-b border-border-subtle transition-colors duration-200 motion-reduce:transition-none',
				isWorkspace ? 'bg-page' : 'bg-page/90 backdrop-blur-md',
				className
			)}
		>
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
				<div className="flex shrink-0 items-center md:flex-1">
					<Logo
						to={to}
						label={resolvedLogoLabel}
					/>
				</div>

				{!isWorkspace && (
					<nav
						aria-label="Основна навігація"
						className="hidden md:flex md:flex-1 md:items-center md:justify-center"
					>
						<ul className="flex items-center gap-1">
							{PUBLIC_NAVIGATION.map(item => (
								<li key={item.to}>
									<NavLink
										to={item.to}
										className={({ isActive }) =>
											cn(
												'inline-flex items-center rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150',
												isActive
													? 'bg-subtle text-primary'
													: 'text-ink-muted hover:bg-subtle hover:text-ink'
											)
										}
									>
										{item.label}
									</NavLink>
								</li>
							))}
						</ul>
					</nav>
				)}

				<div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3 md:flex-1">
					{children}

					<ThemeToggle />

					{!isWorkspace && (
						<>
							<div className="flex items-center gap-2">
								<Link
									to={accountTarget}
									className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-3.5 text-sm font-semibold whitespace-nowrap text-ink transition-colors duration-150 hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:px-4"
								>
									{accountLabel}
								</Link>

								<Link
									to={ROUTES.VETS}
									className="hidden h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-xs transition-colors duration-150 hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:inline-flex"
								>
									Записатися на прийом
								</Link>
							</div>

							<button
								type="button"
								onClick={handleToggleMobileMenu}
								aria-expanded={isMobileMenuOpen}
								aria-controls={mobileMenuId}
								aria-label={
									isMobileMenuOpen
										? 'Закрити меню навігації'
										: 'Відкрити меню навігації'
								}
								className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink transition-colors duration-150 hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 md:hidden"
							>
								{isMobileMenuOpen ? (
									<X
										aria-hidden="true"
										className="h-5 w-5"
									/>
								) : (
									<Menu
										aria-hidden="true"
										className="h-5 w-5"
									/>
								)}
							</button>
						</>
					)}
				</div>
			</div>

			{!isWorkspace && (
				<div
					id={mobileMenuId}
					aria-hidden={!isMobileMenuOpen}
					className={cn(
						'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none md:hidden',
						isMobileMenuOpen
							? 'grid-rows-[1fr] opacity-100'
							: 'pointer-events-none grid-rows-[0fr] opacity-0'
					)}
				>
					<div className="overflow-hidden">
						<nav
							aria-label="Мобільна навігація"
							className={cn(
								'border-t border-border-subtle bg-page/95 px-4 py-3 backdrop-blur-md transition-transform duration-200 ease-out motion-reduce:transition-none',
								isMobileMenuOpen ? 'translate-y-0' : '-translate-y-2'
							)}
						>
							<ul className="flex flex-col gap-1">
								{PUBLIC_NAVIGATION.map(item => (
									<li key={item.to}>
										<NavLink
											to={item.to}
											tabIndex={isMobileMenuOpen ? 0 : -1}
											onClick={handleCloseMobileMenu}
											className={({ isActive }) =>
												cn(
													'group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
													isActive
														? 'bg-subtle text-primary'
														: 'text-ink-muted hover:bg-subtle hover:text-ink'
												)
											}
										>
											{({ isActive }) => (
												<>
													<span>{item.label}</span>
													<ChevronRight
														aria-hidden="true"
														className={cn(
															'h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none',
															isActive
																? 'text-primary'
																: 'text-ink-faint group-hover:text-ink'
														)}
													/>
												</>
											)}
										</NavLink>
									</li>
								))}
							</ul>
						</nav>
					</div>
				</div>
			)}
		</header>
	)
}

export default Header
