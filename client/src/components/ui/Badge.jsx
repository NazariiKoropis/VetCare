// Constants, config & utils
import { cn } from '@utils/cn.js'

const BADGE_VARIANTS = {
	neutral: 'border border-border-subtle bg-subtle text-ink-muted',
	primary: 'bg-primary-soft text-primary',
	accent: 'bg-accent-soft text-accent',
	pending: 'bg-status-pending-bg text-status-pending-text',
	warning: 'bg-status-pending-bg text-status-pending-text',
	confirmed: 'bg-status-confirmed-bg text-status-confirmed-text',
	info: 'bg-status-confirmed-bg text-status-confirmed-text',
	completed: 'bg-status-completed-bg text-status-completed-text',
	success: 'bg-status-completed-bg text-status-completed-text',
	cancelled: 'bg-status-cancelled-bg text-status-cancelled-text',
	danger: 'bg-status-cancelled-bg text-status-cancelled-text',
	PENDING: 'bg-status-pending-bg text-status-pending-text',
	CONFIRMED: 'bg-status-confirmed-bg text-status-confirmed-text',
	COMPLETED: 'bg-status-completed-bg text-status-completed-text',
	CANCELLED: 'bg-status-cancelled-bg text-status-cancelled-text',
}

const BADGE_SIZES = {
	sm: 'px-2 py-0.5 text-[11px]',
	md: 'px-2.5 py-0.5 text-xs',
}

function Badge({
	variant = 'neutral',
	size = 'md',
	className,
	children,
	...props
}) {
	return (
		<span
			className={cn(
				'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap',
				BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
				BADGE_SIZES[size] || BADGE_SIZES.md,
				className
			)}
			{...props}
		>
			{children}
		</span>
	)
}

export default Badge
