// External libraries
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

const BUTTON_VARIANTS = {
	primary:
		'bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover focus-visible:ring-primary/40',
	secondary:
		'border border-border-subtle bg-subtle text-ink hover:bg-elevated focus-visible:ring-primary/30',
	outline:
		'border border-border-strong bg-surface text-ink hover:bg-subtle focus-visible:ring-primary/30',
	ghost:
		'bg-transparent text-ink-muted hover:bg-subtle hover:text-ink focus-visible:ring-primary/30',
	danger:
		'bg-danger text-danger-foreground shadow-xs hover:bg-danger-hover focus-visible:ring-danger/40',
}

const BUTTON_SIZES = {
	sm: 'h-8 rounded-lg px-3 text-xs gap-1.5',
	md: 'h-10 rounded-xl px-4 text-sm gap-2',
	lg: 'h-12 rounded-xl px-6 text-base gap-2.5',
}

const SPINNER_ICON_SIZES = {
	sm: 'h-3.5 w-3.5',
	md: 'h-4 w-4',
	lg: 'h-5 w-5',
}

const NATIVE_BUTTON_TYPES = new Set(['button', 'submit', 'reset'])

function Button({
	type = 'button',
	to,
	variant = 'primary',
	size = 'md',
	loading = false,
	disabled = false,
	fullWidth = false,
	leftIcon = null,
	rightIcon = null,
	onClick,
	tabIndex,
	className,
	children,
	ref,
	...props
}) {
	const isDisabled = disabled || loading

	const sharedClassName = cn(
		'inline-flex cursor-pointer items-center justify-center font-medium select-none transition duration-150 focus:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-55',
		BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
		BUTTON_SIZES[size] || BUTTON_SIZES.md,
		fullWidth && 'w-full',
		isDisabled && 'pointer-events-none opacity-55',
		className
	)

	const leadingSlot = loading ? (
		<Loader2
			aria-hidden="true"
			className={cn(
				'shrink-0 animate-spin text-current',
				SPINNER_ICON_SIZES[size] || SPINNER_ICON_SIZES.md
			)}
		/>
	) : leftIcon ? (
		<span
			aria-hidden="true"
			className="inline-flex shrink-0 items-center"
		>
			{leftIcon}
		</span>
	) : null

	const trailingSlot = rightIcon ? (
		<span
			aria-hidden="true"
			className="inline-flex shrink-0 items-center"
		>
			{rightIcon}
		</span>
	) : null

	const content = (
		<>
			{leadingSlot}
			{children}
			{trailingSlot}
		</>
	)

	if (type === 'link') {
		const handleLinkClick = (event) => {
			if (isDisabled) {
				event.preventDefault()
				return
			}

			onClick?.(event)
		}

		return (
			<Link
				ref={ref}
				to={to ?? '#'}
				aria-disabled={isDisabled || undefined}
				aria-busy={loading || undefined}
				tabIndex={isDisabled ? -1 : tabIndex}
				onClick={handleLinkClick}
				className={sharedClassName}
				{...props}
			>
				{content}
			</Link>
		)
	}

	const resolvedType = NATIVE_BUTTON_TYPES.has(type) ? type : 'button'

	return (
		<button
			ref={ref}
			type={resolvedType}
			disabled={isDisabled}
			aria-busy={loading || undefined}
			tabIndex={tabIndex}
			onClick={onClick}
			className={sharedClassName}
			{...props}
		>
			{content}
		</button>
	)
}

export default Button
