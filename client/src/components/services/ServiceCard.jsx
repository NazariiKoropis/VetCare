// External libraries
import { Link } from 'react-router-dom'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { formatDuration, formatPrice } from '@utils/formatters.js'

// Components
import Badge from '@ui/Badge.jsx'
import Card from '@ui/Card.jsx'

const ACCENT_CATEGORY_NAMES = new Set([
	'діагностика',
	'diagnostics',
	'хірургія',
	'surgery',
])

const resolveCategoryBadgeVariant = (category) => {
	if (typeof category !== 'string') return 'primary'

	return ACCENT_CATEGORY_NAMES.has(category.trim().toLowerCase())
		? 'accent'
		: 'primary'
}

function ServiceCard({
	service,
	to,
	onClick,
	hover,
	badgeVariant,
	currency = 'грн',
	footer = null,
	className,
	...props
}) {
	const isInteractive = Boolean(to || onClick)
	const isHoverable = hover ?? isInteractive
	const resolvedBadgeVariant =
		badgeVariant || resolveCategoryBadgeVariant(service?.category)

	const cardElement = (
		<Card
			hover={isHoverable}
			className={cn('flex h-full flex-col', className)}
			{...(!isInteractive ? props : {})}
		>
			{service?.category ? (
				<Badge
					variant={resolvedBadgeVariant}
					size="md"
					className="self-start font-semibold"
				>
					{service.category}
				</Badge>
			) : null}

			<h3
				className={cn(
					'mt-4 text-lg font-bold leading-snug tracking-tight text-ink',
					isInteractive && 'transition-colors duration-150 group-hover:text-primary'
				)}
			>
				{service?.title}
			</h3>

			<p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted line-clamp-3">
				{service?.description || ''}
			</p>

			<div className="mt-6 flex items-baseline justify-between gap-3 border-t border-border-subtle pt-4">
				<span className="text-sm text-ink-muted tabular-nums">
					{formatDuration(service?.durationMinutes)}
				</span>
				<span className="text-lg font-bold tracking-tight text-ink tabular-nums">
					{formatPrice(service?.price, currency)}
				</span>
			</div>

			{footer ? <div className="mt-4">{footer}</div> : null}
		</Card>
	)

	if (to) {
		return (
			<Link
				to={to}
				className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
				{...props}
			>
				{cardElement}
			</Link>
		)
	}

	if (onClick) {
		return (
			<button
				type="button"
				onClick={onClick}
				className="group block h-full w-full cursor-pointer rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
				{...props}
			>
				{cardElement}
			</button>
		)
	}

	return cardElement
}

export default ServiceCard
