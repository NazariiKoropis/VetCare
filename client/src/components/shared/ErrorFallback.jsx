// External libraries
import { AlertTriangle, RefreshCw } from 'lucide-react'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function ErrorFallback({ error, resetErrorBoundary }) {
	const errorMessage =
		typeof error?.message === 'string' && error.message.trim()
			? error.message.trim()
			: 'Виникла непередбачена помилка під час відображення сторінки.'

	return (
		<section
			role="alert"
			className="mx-auto flex max-w-lg items-center justify-center px-4 py-12"
		>
			<Card
				padding="lg"
				className="w-full text-center"
			>
				<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
					<AlertTriangle
						aria-hidden="true"
						className="h-6 w-6"
					/>
				</div>

				<h2 className="text-lg font-semibold tracking-tight text-ink">
					Щось пішло не так
				</h2>

				<p className="mt-2 text-sm leading-relaxed text-ink-muted">
					{errorMessage}
				</p>

				{typeof resetErrorBoundary === 'function' ? (
					<div className="mt-6 flex justify-center">
						<Button onClick={resetErrorBoundary}>
							<RefreshCw
								aria-hidden="true"
								className="h-4 w-4"
							/>
							<span>Спробувати ще раз</span>
						</Button>
					</div>
				) : null}
			</Card>
		</section>
	)
}

export default ErrorFallback
