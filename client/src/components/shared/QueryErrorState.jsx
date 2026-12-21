// External libraries
import { RefreshCw } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function QueryErrorState({
	error,
	fallback = 'Не вдалося завантажити дані.',
	onRetry,
	isRetrying = false,
	className,
}) {
	return (
		<Card
			className={cn(
				'flex flex-col items-center justify-between gap-4 sm:flex-row',
				className
			)}
		>
			<p className="text-sm text-ink-muted">
				{getErrorMessage(error, fallback)}
			</p>
			{typeof onRetry === 'function' ? (
				<Button
					variant="outline"
					size="sm"
					loading={isRetrying}
					leftIcon={<RefreshCw className="h-4 w-4" />}
					onClick={() => onRetry()}
				>
					Повторити
				</Button>
			) : null}
		</Card>
	)
}

export default QueryErrorState
