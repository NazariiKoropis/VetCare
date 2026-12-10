// External libraries
import { Loader2 } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

const SPINNER_SIZES = {
	sm: 'h-4 w-4',
	md: 'h-6 w-6',
	lg: 'h-9 w-9',
}

function Spinner({ size = 'md', fullScreen = false, className }) {
	const icon = (
		<Loader2
			aria-hidden="true"
			className={cn(
				'animate-spin text-primary',
				SPINNER_SIZES[size] || SPINNER_SIZES.md,
				className
			)}
		/>
	)

	if (fullScreen) {
		return (
			<div
				role="status"
				aria-live="polite"
				aria-label="Завантаження"
				className="flex min-h-screen w-full items-center justify-center bg-page text-ink"
			>
				{icon}
			</div>
		)
	}

	return (
		<span
			role="status"
			aria-live="polite"
			aria-label="Завантаження"
			className="inline-flex items-center justify-center"
		>
			{icon}
		</span>
	)
}

export default Spinner
