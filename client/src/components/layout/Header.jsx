// Constants, config & utils
import { HEADER_VARIANTS } from '@constants/layout.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

// Components
import Logo from '@shared/Logo.jsx'
import ThemeToggle from '@shared/ThemeToggle.jsx'

function Header({
	className,
	to = ROUTES.HOME,
	variant = HEADER_VARIANTS.PUBLIC,
	logoLabel,
	children,
}) {
	const isWorkspace = variant === HEADER_VARIANTS.WORKSPACE

	const resolvedLogoLabel =
		logoLabel ||
		(isWorkspace ? 'VetCare — До кабінету' : 'VetCare — На головну')

	return (
		<header
			className={cn(
				'sticky top-0 z-30 border-b border-border-subtle',
				isWorkspace ? 'bg-surface' : 'bg-surface/90 backdrop-blur-md',
				className
			)}
		>
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
				<Logo
					to={to}
					label={resolvedLogoLabel}
				/>

				<div className="flex items-center gap-3">
					{children}
					<ThemeToggle />
				</div>
			</div>
		</header>
	)
}

export default Header
