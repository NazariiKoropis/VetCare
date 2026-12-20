// External libraries
import { useState } from 'react'
import { Check, Clock, Loader2, RefreshCw, RotateCcw, Search, X } from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServiceCategories } from '@hooks/useServiceCategories.js'
import { useServices } from '@hooks/useServices.js'

// Constants, config & utils
import {
	SERVICE_DEFAULT_PAGE_LIMIT,
	SERVICE_DEFAULT_SORT_KEY,
	SERVICE_PAGE_LIMIT_OPTIONS,
	SERVICE_SKELETON_KEYS,
	SERVICE_SORT_OPTIONS,
} from '@constants/services.js'
import { cn } from '@utils/cn.js'
import { formatDuration, formatPrice } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

function ServiceStep({ selectedServiceId, onSelect }) {
	const [searchInput, setSearchInput] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [sortKey, setSortKey] = useState(SERVICE_DEFAULT_SORT_KEY)
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(SERVICE_DEFAULT_PAGE_LIMIT)

	const debouncedSearch = useDebounce(searchInput, 250)
	const [sortBy, sortOrder] = sortKey.split(':')

	const { data: categoriesResponse, isPending: isCategoriesPending } =
		useServiceCategories({
			page: 1,
			limit: 100,
			sortBy: 'name',
			sortOrder: 'asc',
		})

	const {
		data: servicesResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = useServices({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		categoryId: categoryId || undefined,
		sortBy,
		sortOrder,
	})

	const categories = categoriesResponse?.data?.serviceCategories ?? []
	const categoryOptions = categories.map((cat) => ({
		value: cat.id,
		label: cat.name,
	}))

	const services = servicesResponse?.data?.services ?? []
	const pagination = servicesResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const hasActiveFilters = Boolean(
		searchInput.trim() || categoryId || sortKey !== SERVICE_DEFAULT_SORT_KEY
	)

	const handleSearchChange = (value) => {
		setSearchInput(value)
		setPage(1)
	}

	const handleCategoryChange = (value) => {
		setCategoryId(value)
		setPage(1)
	}

	const handleSortChange = (value) => {
		setSortKey(value)
		setPage(1)
	}

	const handleLimitChange = (nextLimit) => {
		setLimit(nextLimit)
		setPage(1)
	}

	const handleResetFilters = () => {
		setSearchInput('')
		setCategoryId('')
		setSortKey(SERVICE_DEFAULT_SORT_KEY)
		setPage(1)
	}

	return (
		<div className="space-y-5">
			<div className="space-y-1">
				<h2 className="text-xl font-bold tracking-tight text-ink">
					1. Оберіть послугу
				</h2>
				<p className="text-sm text-ink-muted">
					Тривалість прийому визначає доступні 15-хвилинні слоти у лікаря.
				</p>
			</div>

			{/* Filters toolbar: Search + Category Select + Sort Select */}
			<div className="space-y-3 rounded-2xl border border-border-subtle bg-subtle/40 p-3.5 sm:p-4">
				<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
					<div className="relative md:col-span-5">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							placeholder="Пошук послуги за назвою..."
							aria-label="Пошук послуги"
							value={searchInput}
							onChange={(event) => handleSearchChange(event.target.value)}
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => handleSearchChange('')}
								aria-label="Очистити пошук"
								className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
							>
								<X
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
							</button>
						) : null}
					</div>

					<div className="md:col-span-4">
						<Select
							aria-label="Фільтр за категорією"
							placeholder={
								isCategoriesPending ? 'Завантаження...' : 'Усі категорії'
							}
							options={categoryOptions}
							value={categoryId}
							disabled={isCategoriesPending}
							onChange={(event) => handleCategoryChange(event.target.value)}
						/>
					</div>

					<div className="md:col-span-3">
						<Select
							aria-label="Сортування послуг"
							options={SERVICE_SORT_OPTIONS}
							value={sortKey}
							onChange={(event) => handleSortChange(event.target.value)}
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle/80 pt-3">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Знайдено послуг:{' '}
							<strong className="font-semibold text-ink">
								{pagination.total}
							</strong>
						</span>
						{isFetching && !isPending ? (
							<Loader2
								aria-label="Оновлення списку"
								className="h-3.5 w-3.5 animate-spin text-primary"
							/>
						) : null}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{hasActiveFilters ? (
							<Button
								variant="ghost"
								size="sm"
								leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
								onClick={handleResetFilters}
							>
								Скинути
							</Button>
						) : null}
						<PageSizeSelect
							value={limit}
							options={SERVICE_PAGE_LIMIT_OPTIONS}
							onChange={handleLimitChange}
						/>
					</div>
				</div>
			</div>

			{/* Services grid */}
			{isPending ? (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{SERVICE_SKELETON_KEYS.map((key) => (
						<Card
							key={key}
							className="h-28 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список послуг.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Повторити
					</Button>
				</Card>
			) : services.length === 0 ? (
				<EmptyState
					title="Послуг не знайдено"
					description="Спробуйте змінити пошуковий запит або обрати іншу категорію."
					actionLabel="Скинути фільтри"
					onAction={handleResetFilters}
				/>
			) : (
				<div
					className={cn(
						'grid grid-cols-1 gap-3 transition-opacity md:grid-cols-2',
						isPlaceholderData && isFetching && 'opacity-70'
					)}
				>
					{services.map((service) => {
						const isSelected = selectedServiceId === service.id
						const categoryName =
							typeof service.category === 'object'
								? service.category?.name
								: service.category

						return (
							<button
								key={service.id}
								type="button"
								onClick={() => onSelect(service)}
								aria-pressed={isSelected}
								className={cn(
									'flex h-full w-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
									isSelected
										? 'border-primary bg-primary-soft/50 shadow-xs'
										: 'border-border-subtle bg-surface hover:border-border-strong hover:bg-subtle/40'
								)}
							>
								<div className="flex items-start justify-between gap-3">
									<div className="min-w-0 space-y-1.5">
										{categoryName ? (
											<Badge
												variant="neutral"
												size="sm"
											>
												{categoryName}
											</Badge>
										) : null}
										<h3 className="text-base font-bold leading-snug text-ink">
											{service.title}
										</h3>
									</div>

									<span
										className={cn(
											'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition',
											isSelected
												? 'border-primary bg-primary text-primary-foreground'
												: 'border-border-strong bg-surface text-transparent'
										)}
									>
										<Check
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
									</span>
								</div>

								{service.description ? (
									<p className="text-xs leading-relaxed text-ink-muted line-clamp-2">
										{service.description}
									</p>
								) : null}

								<div className="flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-2.5 text-sm tabular-nums">
									<span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
										<Clock
											aria-hidden="true"
											className="h-3.5 w-3.5 text-ink-faint"
										/>
										{formatDuration(service.durationMinutes)}
									</span>
									<span className="font-bold text-ink">
										{formatPrice(service.price, 'грн')}
									</span>
								</div>
							</button>
						)
					})}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={setPage}
				disabled={isFetching}
			/>
		</div>
	)
}

export default ServiceStep