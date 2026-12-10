// Constants, config & utils
import { env } from '@config/env.js'
import { FOOTER_VARIANTS } from '@constants/layout.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

// Components
import Logo from '@shared/Logo.jsx'

function Footer({
	className,
	to = ROUTES.HOME,
	variant = FOOTER_VARIANTS.FULL,
	logoLabel,
	children
}) {
	const isCompact = variant === FOOTER_VARIANTS.COMPACT

	const currentYear = new Date().getFullYear()

	const resolvedLogoLabel =
		logoLabel || (isCompact ? 'VetCare - До кабінету' : 'VetCare - На головну')

	return (
		<footer
			className={cn(
				'mt-auto border-t border-border-subtle',
				isCompact ? 'bg-surface' : 'bg-surface/90 backdrop-blur-md',
				className
			)}
		>
			<div
				className={cn(
					'mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8',
					isCompact ? 'h-12 text-xs' : 'min-h-16 py-4 text-sm'
				)}
			>
				<Logo
					to={to}
					compact={isCompact}
					label={resolvedLogoLabel}
				/>
				<div className="flex flex-wrap items-center gap-3 text-ink-muted">
					{children ?? (
						<span>
							© {currentYear} {env.appName}. Ветеринарна клініка
						</span>
					)}
				</div>
			</div>
		</footer>
	)
}

export default Footer
