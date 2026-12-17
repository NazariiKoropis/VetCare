// External libraries
import {
	ArrowRight,
	Clock,
	ExternalLink,
	Mail,
	MapPin,
	Phone,
} from 'lucide-react'

// Constants, config & utils
import { CLINIC_INFO } from '@constants/clinic.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function LocationSection({
	showAboutButton = true,
	showEmail = false,
	primaryActionTo,
	primaryActionLabel,
	className,
}) {
	const resolvedActionTo =
		primaryActionTo || (showAboutButton ? ROUTES.ABOUT_US : '')
	const resolvedActionLabel =
		primaryActionLabel || (showAboutButton ? 'Про нас' : '')

	return (
		<section
			aria-labelledby="location-section-heading"
			className={cn('border-t border-border-subtle bg-subtle', className)}
		>
			<div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
				<div className="lg:col-span-5">
					<Badge
						variant="primary"
						size="md"
						className="font-semibold"
					>
						Локація клініки
					</Badge>

					<h2
						id="location-section-heading"
						className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
					>
						Завітайте до VetCare у центрі Києва
					</h2>

					<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
						{CLINIC_INFO.description}
					</p>

					<ul className="mt-6 space-y-4">
						<li className="flex items-start gap-3.5">
							<span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary">
								<MapPin
									aria-hidden="true"
									className="h-4.5 w-4.5"
								/>
							</span>
							<div className="min-w-0">
								<p className="text-sm font-semibold text-ink">
									{CLINIC_INFO.address}
								</p>
								<p className="mt-0.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
									{CLINIC_INFO.landmark}
								</p>
							</div>
						</li>

						<li className="flex items-start gap-3.5">
							<span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary">
								<Clock
									aria-hidden="true"
									className="h-4.5 w-4.5"
								/>
							</span>
							<div className="min-w-0 text-sm text-ink-muted tabular-nums">
								<p className="font-semibold text-ink">
									{CLINIC_INFO.hoursWeekdays}
								</p>
								<p className="mt-0.5">{CLINIC_INFO.hoursSunday}</p>
							</div>
						</li>

						<li className="flex items-start gap-3.5">
							<span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary">
								<Phone
									aria-hidden="true"
									className="h-4.5 w-4.5"
								/>
							</span>
							<div className="min-w-0">
								<a
									href={CLINIC_INFO.phoneHref}
									className="text-sm font-semibold text-ink tabular-nums transition-colors duration-150 hover:text-primary focus:outline-none focus-visible:underline"
								>
									{CLINIC_INFO.phoneDisplay}
								</a>
								<p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
									Консультації та екстрені питання телефоном
								</p>
							</div>
						</li>

						{showEmail ? (
							<li className="flex items-start gap-3.5">
								<span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary">
									<Mail
										aria-hidden="true"
										className="h-4.5 w-4.5"
									/>
								</span>
								<div className="min-w-0">
									<a
										href={CLINIC_INFO.emailHref}
										className="text-sm font-semibold text-ink transition-colors duration-150 hover:text-primary focus:outline-none focus-visible:underline"
									>
										{CLINIC_INFO.email}
									</a>
									<p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
										Електронна пошта для запитів і документів
									</p>
								</div>
							</li>
						) : null}
					</ul>

					<div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
						{resolvedActionTo && resolvedActionLabel ? (
							<Button
								type="link"
								to={resolvedActionTo}
								rightIcon={<ArrowRight className="h-4 w-4" />}
								className="w-full sm:w-auto"
							>
								{resolvedActionLabel}
							</Button>
						) : null}

						<a
							href={CLINIC_INFO.mapExternalUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto"
						>
							<span>Відкрити на карті</span>
							<ExternalLink
								aria-hidden="true"
								className="h-4 w-4 shrink-0"
							/>
						</a>
					</div>
				</div>

				<div className="lg:col-span-7">
					<Card
						padding="none"
						className="overflow-hidden rounded-2xl border-border-subtle bg-surface shadow-sm sm:rounded-3xl"
					>
						<div className="relative aspect-4/3 w-full bg-page sm:aspect-16/10 lg:aspect-auto lg:h-[420px]">
							<iframe
								title={`Карта розташування клініки VetCare: ${CLINIC_INFO.address}`}
								src={CLINIC_INFO.mapEmbedUrl}
								loading="lazy"
								referrerPolicy="no-referrer-when-downgrade"
								className="h-full w-full border-0 transition-[filter] duration-200 dark:invert-[0.9] dark:hue-rotate-180 dark:brightness-95 dark:contrast-90"
							/>
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface px-4 py-3 text-xs text-ink-muted sm:px-5">
							<span>{CLINIC_INFO.address}</span>
							<a
								href={CLINIC_INFO.mapExternalUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1.5 font-semibold text-primary transition-colors duration-150 hover:text-primary-hover focus:outline-none focus-visible:underline"
							>
								<span>Прокласти маршрут</span>
								<ExternalLink
									aria-hidden="true"
									className="h-3.5 w-3.5 shrink-0"
								/>
							</a>
						</div>
					</Card>
				</div>
			</div>
		</section>
	)
}

export default LocationSection
