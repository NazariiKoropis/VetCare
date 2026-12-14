// External libraries
import { Link, NavLink } from 'react-router-dom'

// Constants, config & utils
import { HEADER_VARIANTS } from '@constants/layout.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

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
	const isWorkspace = variant === HEADER_VARIANTS.WORKSPACE

	const resolvedLogoLabel =
		logoLabel ||
		(isWorkspace ? 'VetCare — До кабінету' : 'VetCare — На головну')

	return (
		<header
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

				<div className="flex shrink-0 items-center justify-end gap-2.5 sm:gap-3 md:flex-1">
					{isWorkspace && (
						<span className="hidden rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink-muted sm:inline-flex">
							Робоча панель
						</span>
					)}

					{children}

					<ThemeToggle />

					{!isWorkspace && (
						<div className="flex items-center gap-2">
							<Link
								to={ROUTES.LOGIN}
								className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold whitespace-nowrap text-ink transition-colors duration-150 hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
							>
								Увійти
							</Link>

							<Link
								to={ROUTES.VETS}
								className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-xs transition-colors duration-150 hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
							>
								Записатися на прийом
							</Link>
						</div>
					)}
				</div>
			</div>
		</header>
	)
}

export default Header
