// External libraries
import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw, Stethoscope } from 'lucide-react'

// API & hooks
import { useServices } from '@hooks/useServices.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ServiceCard from '@components/services/ServiceCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const SKELETON_ITEMS = ['service-1', 'service-2', 'service-3', 'service-4']

function PopularServicesSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження популярних послуг"
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
		>
			{SKELETON_ITEMS.map(itemKey => (
				<Card
					key={itemKey}
					className="flex h-full flex-col animate-pulse"
				>
					<div className="h-6 w-24 rounded-full bg-subtle" />
					<div className="mt-4 h-6 w-4/5 rounded-lg bg-subtle" />
					<div className="mt-3 flex-1 space-y-2">
						<div className="h-4 w-full rounded bg-subtle" />
						<div className="h-4 w-5/6 rounded bg-subtle" />
						<div className="h-4 w-2/3 rounded bg-subtle" />
					</div>
					<div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
						<div className="h-4 w-12 rounded bg-subtle" />
						<div className="h-6 w-20 rounded bg-subtle" />
					</div>
				</Card>
			))}
		</div>
	)
}

function PopularServices() {
	const { data, isLoading, isError, error, refetch } = useServices({
		page: 1,
		limit: 4
	})

	const services = data?.data?.services ?? []

	return (
		<section
			aria-labelledby="popular-services-heading"
			className="border-t border-border-subtle bg-page"
		>
			<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h2
							id="popular-services-heading"
							className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
						>
							Популярні послуги
						</h2>
						<p className="mt-2 text-sm text-ink-muted sm:text-base">
							Чесна вартість і точна тривалість прийому відомі ще до візиту.
						</p>
					</div>

					<Link
						to={ROUTES.SERVICES}
						className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-hover focus:outline-none focus-visible:underline sm:self-end"
					>
						<span>Усі послуги</span>
						<ArrowRight
							aria-hidden="true"
							className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
						/>
					</Link>
				</div>

				<div className="mt-8">
					{isLoading ? (
						<PopularServicesSkeleton />
					) : isError ? (
						<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
							<p className="text-sm text-ink-muted">
								{getErrorMessage(
									error,
									'Не вдалося завантажити популярні послуги.'
								)}
							</p>
							<Button
								variant="outline"
								size="sm"
								leftIcon={<RefreshCw className="h-4 w-4" />}
								onClick={() => refetch()}
							>
								Спробувати ще раз
							</Button>
						</Card>
					) : services.length === 0 ? (
						<EmptyState
							icon={Stethoscope}
							title="Послуги незабаром з'являться"
							description="Ми оновлюємо перелік ветеринарних послуг клініки."
						/>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
							{services.map(service => (
								<ServiceCard
									key={service.id}
									service={service}
									to={`${ROUTES.VETS}?serviceId=${encodeURIComponent(service.id)}`}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	)
}

export default PopularServices
