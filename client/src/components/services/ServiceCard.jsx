// External libraries
import { Link } from 'react-router-dom'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { formatDuration, formatPrice } from '@utils/formatters.js'

// Components
import Badge from '@ui/Badge.jsx'
import Card from '@ui/Card.jsx'

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/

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

	const categoryName =
		typeof service?.category === 'string'
			? service.category
			: service?.category?.name || ''
	const categoryColor =
		typeof service?.category === 'object' &&
		service?.category !== null &&
		typeof service.category.color === 'string'
			? service.category.color.trim()
			: ''
	const hasCustomColor = !badgeVariant && HEX_COLOR_REGEX.test(categoryColor)

	const categoryBadgeStyle = hasCustomColor
		? {
				backgroundColor: `color-mix(in srgb, ${categoryColor} 14%, transparent)`,
				borderColor: `color-mix(in srgb, ${categoryColor} 30%, transparent)`,
				color: `color-mix(in srgb, ${categoryColor} 58%, var(--text-primary))`,
			}
		: undefined

	const cardElement = (
		<Card
			hover={isHoverable}
			className={cn('flex h-full flex-col', className)}
			{...(!isInteractive ? props : {})}
		>
			{categoryName ? (
				<Badge
					variant={hasCustomColor ? 'neutral' : badgeVariant || 'primary'}
					size="md"
					style={categoryBadgeStyle}
					className={cn('self-start font-semibold', hasCustomColor && 'border')}
				>
					{categoryName}
				</Badge>
			) : null}

			<h3
				className={cn(
					'mt-4 text-lg font-bold leading-snug tracking-tight text-ink',
					isInteractive &&
						'transition-colors duration-150 group-hover:text-primary'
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
