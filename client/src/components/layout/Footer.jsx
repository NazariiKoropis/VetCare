// External libraries
import { Link } from 'react-router-dom'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { env } from '@config/env.js'
import { FOOTER_VARIANTS } from '@constants/layout.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Logo from '@shared/Logo.jsx'

const CLINIC_INFO = {
	description:
		'Ветеринарна клініка доказової медицини та зручного онлайн-запису у Києві.',
	address: 'м. Київ, вул. Рейтарська, 18',
	phoneDisplay: '+38 (044) 230-45-12',
	phoneHref: 'tel:+380442304512',
	email: 'care@vetcare.ua',
	emailHref: 'mailto:care@vetcare.ua',
	hoursWeekdays: 'Пн – Сб: 08:30 – 21:00',
	hoursSunday: 'Нд: 09:00 – 19:00',
	localeCode: 'UA'
}

const FOOTER_LINK_BASE_CLASS =
	'relative inline-block pb-0.5 transition-colors duration-200 hover:text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100 focus:outline-none focus-visible:text-primary focus-visible:after:scale-x-100 motion-reduce:transition-none motion-reduce:after:transition-none'

const FOOTER_LIST_LINK_CLASS = cn(
	FOOTER_LINK_BASE_CLASS,
	'transition-all hover:translate-x-0.5 motion-reduce:hover:translate-x-0'
)

function Footer({
	className,
	to = ROUTES.HOME,
	variant = FOOTER_VARIANTS.FULL,
	logoLabel,
	children
}) {
	const isAuthenticated = useAuthStore(state => state.isAuthenticated)
	const userRole = useAuthStore(state => state.user?.role)

	const isCompact = variant === FOOTER_VARIANTS.COMPACT
	const currentYear = new Date().getFullYear()
	const resolvedLogoLabel =
		logoLabel || (isCompact ? 'VetCare — До кабінету' : 'VetCare — На головну')

	const navigationLinks = [
		{ to: ROUTES.SERVICES, label: 'Послуги' },
		{ to: ROUTES.VETS, label: 'Лікарі' },
		{ to: ROUTES.CLIENT.BOOKING, label: 'Онлайн-запис' },
		isAuthenticated && userRole
			? { to: getDefaultRouteByRole(userRole), label: 'Кабінет' }
			: { to: ROUTES.LOGIN, label: 'Увійти' }
	]

	if (isCompact) {
		return (
			<footer
				className={cn(
					'mt-auto border-t border-border-subtle bg-subtle',
					className
				)}
			>
				<div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
					<Logo
						to={to}
						compact
						label={resolvedLogoLabel}
					/>
					<div className="flex flex-wrap items-center gap-3 text-ink-muted">
						{children ?? (
							<span>
								© {currentYear} {env.appName}. Усі права захищено.
							</span>
						)}
					</div>
				</div>
			</footer>
		)
	}

	return (
		<footer
			className={cn(
				'mt-auto border-t border-border-subtle bg-subtle text-ink',
				className
			)}
		>
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				{/* Desktop footer */}
				<div className="hidden pt-12 pb-8 md:block">
					<div className="grid grid-cols-12 gap-8 lg:gap-12">
						<div className="col-span-4 lg:col-span-5">
							<Logo
								to={to}
								label={resolvedLogoLabel}
							/>
							<p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
								{CLINIC_INFO.description}
							</p>
						</div>

						<div className="col-span-2">
							<h3 className="text-sm font-semibold text-ink">Навігація</h3>
							<ul className="mt-4 flex flex-col gap-2.5 text-sm text-ink-muted">
								{navigationLinks.map(item => (
									<li key={item.to}>
										<Link
											to={item.to}
											className={FOOTER_LIST_LINK_CLASS}
										>
											{item.label}
										</Link>
									</li>
								))}
							</ul>
						</div>

						<div className="col-span-3">
							<h3 className="text-sm font-semibold text-ink">Години роботи</h3>
							<ul className="mt-4 flex flex-col gap-2.5 text-sm text-ink-muted tabular-nums">
								<li>{CLINIC_INFO.hoursWeekdays}</li>
								<li>{CLINIC_INFO.hoursSunday}</li>
							</ul>
						</div>

						<div className="col-span-3 lg:col-span-2">
							<h3 className="text-sm font-semibold text-ink">Контакти</h3>
							<ul className="mt-4 flex flex-col gap-2.5 text-sm text-ink-muted">
								<li>{CLINIC_INFO.address}</li>
								<li>
									<a
										href={CLINIC_INFO.phoneHref}
										className={cn(FOOTER_LIST_LINK_CLASS, 'tabular-nums')}
									>
										{CLINIC_INFO.phoneDisplay}
									</a>
								</li>
								<li>
									<a
										href={CLINIC_INFO.emailHref}
										className={FOOTER_LIST_LINK_CLASS}
									>
										{CLINIC_INFO.email}
									</a>
								</li>
							</ul>
						</div>
					</div>

					<div className="mt-10 flex items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-ink-muted">
						<div>
							{children ?? (
								<span>
									© {currentYear} {env.appName}. Усі права захищено.
								</span>
							)}
						</div>
						<span className="font-semibold tracking-wide text-ink-muted">
							{CLINIC_INFO.localeCode}
						</span>
					</div>
				</div>

				{/* Mobile footer */}
				<div className="py-8 md:hidden">
					<Link
						to={to}
						aria-label={resolvedLogoLabel}
						className="inline-block text-2xl font-bold tracking-tight text-ink transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:underline"
					>
						{env.appName}
					</Link>

					<p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
						{CLINIC_INFO.address} ·{' '}
						<a
							href={CLINIC_INFO.phoneHref}
							className={cn(FOOTER_LINK_BASE_CLASS, 'tabular-nums')}
						>
							{CLINIC_INFO.phoneDisplay}
						</a>
					</p>

					<p className="mt-3.5 text-sm leading-relaxed text-ink-muted tabular-nums">
						{CLINIC_INFO.hoursWeekdays} · {CLINIC_INFO.hoursSunday}
					</p>

					<div className="mt-6 flex items-center justify-between gap-4 border-t border-border-subtle pt-5 text-sm text-ink-muted">
						<div>
							{children ?? (
								<span>
									© {currentYear} {env.appName}
								</span>
							)}
						</div>
						<span className="text-xs font-semibold tracking-wide text-ink-muted">
							{CLINIC_INFO.localeCode}
						</span>
					</div>
				</div>
			</div>
		</footer>
	)
}

export default Footer
