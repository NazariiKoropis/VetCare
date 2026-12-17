// External libraries
import { RefreshCw, Users } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import VetCard from '@components/vets/VetCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Pagination from '@ui/Pagination.jsx'

const SKELETON_ITEMS = Array.from({ length: 6 }, (_, idx) => `vet-skel-${idx}`)

function VetsGridSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження списку лікарів"
			className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
		>
			{SKELETON_ITEMS.map((itemKey) => (
				<Card
					key={itemKey}
					className="flex h-full flex-col animate-pulse"
				>
					<div className="flex items-center gap-3.5">
						<div className="h-14 w-14 shrink-0 rounded-full bg-subtle" />
						<div className="min-w-0 flex-1 space-y-2">
							<div className="h-4 w-3/4 rounded bg-subtle" />
							<div className="h-3.5 w-1/2 rounded bg-subtle" />
						</div>
					</div>
					<div className="mt-4 space-y-2">
						<div className="h-3.5 w-full rounded bg-subtle" />
						<div className="h-3.5 w-4/5 rounded bg-subtle" />
					</div>
					<div className="mt-4 flex gap-1.5">
						<div className="h-5 w-16 rounded-full bg-subtle" />
						<div className="h-5 w-20 rounded-full bg-subtle" />
					</div>
					<div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
						<div className="h-4 w-12 rounded bg-subtle" />
						<div className="flex gap-2">
							<div className="h-8 w-24 rounded-lg bg-subtle" />
							<div className="h-8 w-24 rounded-lg bg-subtle" />
						</div>
					</div>
				</Card>
			))}
		</div>
	)
}

function VetsCatalogGrid({
	vets,
	pagination,
	isPending,
	isError,
	error,
	isPlaceholderData,
	hasAnyActiveFilter,
	isStaffUser,
	selectedService,
	onRefetch,
	onResetFilters,
	onPageChange,
}) {
	return (
		<div className="mt-6">
			{isPending ? (
				<VetsGridSkeleton />
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(
							error,
							'Не вдалося завантажити список ветеринарів.'
						)}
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
			) : vets.length === 0 ? (
				<EmptyState
					icon={Users}
					title={
						hasAnyActiveFilter
							? 'За обраними критеріями лікарів не знайдено'
							: 'Список лікарів наразі порожній'
					}
					description={
						hasAnyActiveFilter
							? 'Спробуйте змінити спеціалізацію, послугу, рейтинг або пошуковий запит.'
							: 'Незабаром тут зʼявляться профілі наших спеціалістів.'
					}
					actionLabel={hasAnyActiveFilter ? 'Скинути фільтри' : undefined}
					onAction={hasAnyActiveFilter ? onResetFilters : undefined}
				/>
			) : (
				<>
					<div
						className={cn(
							'grid grid-cols-1 gap-4 transition-opacity duration-150 md:grid-cols-2 xl:grid-cols-3',
							isPlaceholderData && 'opacity-65'
						)}
					>
						{vets.map((vet) => (
							<VetCard
								key={vet.userId || vet.id}
								vet={vet}
								maxVisibleTags={3}
								showBio
								showServices
								maxVisibleServices={2}
								showDetailButton
								useTagColors
								showBookButton={!isStaffUser}
								selectedService={selectedService}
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

export default VetsCatalogGrid
