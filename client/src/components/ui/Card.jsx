// Constants, config & utils
import { cn } from '@utils/cn.js'

const CARD_PADDINGS = {
	none: 'p-0',
	sm: 'p-4',
	md: 'p-6',
	lg: 'p-6 sm:p-8',
}

function Card({
	padding = 'md',
	hover = false,
	className,
	children,
	ref,
	...props
}) {
	return (
		<div
			ref={ref}
			className={cn(
				'rounded-2xl border border-border-subtle bg-surface text-ink shadow-xs',
				CARD_PADDINGS[padding] || CARD_PADDINGS.md,
				hover &&
					'transition duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md',
				className
			)}
			{...props}
		>
			{children}
		</div>
	)
}

export default Card
