// External libraries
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
		'bg-red-600 text-white shadow-xs hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 focus-visible:ring-red-500/40',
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

function Button({
	type = 'button',
	variant = 'primary',
	size = 'md',
	loading = false,
	disabled = false,
	fullWidth = false,
	className,
	children,
	ref,
	...props
}) {
	const isDisabled = disabled || loading

	return (
		<button
			ref={ref}
			type={type}
			disabled={isDisabled}
			aria-busy={loading || undefined}
			className={cn(
				'inline-flex cursor-pointer items-center justify-center font-medium select-none transition duration-150 focus:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-55',
				BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
				BUTTON_SIZES[size] || BUTTON_SIZES.md,
				fullWidth && 'w-full',
				className
			)}
			{...props}
		>
			{loading ? (
				<Loader2
					aria-hidden="true"
					className={cn(
						'shrink-0 animate-spin text-current',
						SPINNER_ICON_SIZES[size] || SPINNER_ICON_SIZES.md
					)}
				/>
			) : null}
			{children}
		</button>
	)
}

export default Button
