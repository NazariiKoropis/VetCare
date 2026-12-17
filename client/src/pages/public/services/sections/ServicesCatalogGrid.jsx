// External libraries
import { ArrowRight, RefreshCw, Stethoscope } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ServiceCard from '@components/services/ServiceCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Pagination from '@ui/Pagination.jsx'

const SKELETON_ITEMS = Array.from({ length: 8 }, (_, idx) => `svc-skel-${idx}`)

function ServicesGridSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження каталогу послуг"
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
		>
			{SKELETON_ITEMS.map((itemKey) => (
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

function ServicesCatalogGrid({
	services,
	pagination,
	isPending,
	isError,
	error,
	isPlaceholderData,
	hasPriceError,
	priceErrorMessage,
	hasAnyActiveFilter,
	isStaffUser,
	onRefetch,
	onResetFilters,
	onBookService,
	onPageChange,
}) {
	return (
		<div className="mt-6">
			{hasPriceError ? (
				<EmptyState
					icon={Stethoscope}
					title="Перевірте діапазон цін"
					description={priceErrorMessage}
					actionLabel="Скинути фільтри"
					onAction={onResetFilters}
				/>
			) : isPending ? (
				<ServicesGridSkeleton />
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити каталог послуг.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={onRefetch}
					>
						Спробувати ще раз
					</Button>
				</Card>
			) : services.length === 0 ? (
				<EmptyState
					icon={Stethoscope}
					title={
						hasAnyActiveFilter
							? 'За вашим запитом послуг не знайдено'
							: 'Список послуг наразі порожній'
					}
					description={
						hasAnyActiveFilter
							? 'Спробуйте змінити категорію, діапазон цін або очистити пошук.'
							: 'Незабаром адміністратор додасть доступні ветеринарні послуги.'
					}
					actionLabel={hasAnyActiveFilter ? 'Скинути фільтри' : undefined}
					onAction={hasAnyActiveFilter ? onResetFilters : undefined}
				/>
			) : (
				<>
					<div
						className={cn(
							'grid grid-cols-1 gap-4 transition-opacity duration-150 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4',
							isPlaceholderData && 'opacity-65'
						)}
					>
						{services.map((service) => (
							<ServiceCard
								key={service.id}
								service={service}
								hover
								footer={
									isStaffUser ? (
										<Button
											type="link"
											to={`${ROUTES.VETS}?serviceId=${encodeURIComponent(service.id)}`}
											fullWidth
											size="sm"
											variant="outline"
										>
											Спеціалісти
										</Button>
									) : (
										<Button
											type="link"
											to={ROUTES.CLIENT.BOOKING}
											fullWidth
											size="sm"
											variant="secondary"
											rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
											onClick={() => onBookService(service)}
											className="border-transparent bg-primary-soft font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
										>
											Записатися
										</Button>
									)
								}
							/>
						))}
					</div>

					{pagination.totalPages > 1 ? (
						<div className="mt-10">
							<Pagination
								page={pagination.page}
								totalPages={pagination.totalPages}
								disabled={isPlaceholderData}
								onPageChange={onPageChange}
							/>
						</div>
					) : null}
				</>
			)}
		</div>
	)
}

export default ServicesCatalogGrid
