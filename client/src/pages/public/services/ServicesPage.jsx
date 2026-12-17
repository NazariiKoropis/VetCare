// External libraries
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	ArrowRight,
	Loader2,
	RefreshCw,
	RotateCcw,
	Search,
	Stethoscope,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServiceCategories } from '@hooks/useServiceCategories.js'
import { useServices } from '@hooks/useServices.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ServiceCard from '@components/services/ServiceCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

const SERVICES_PAGE_LIMIT = 12
const DEFAULT_SORT_BY = 'title'
const DEFAULT_SORT_ORDER = 'asc'

const SORT_OPTIONS = [
	{ value: 'title:asc', label: 'За назвою (А → Я)' },
	{ value: 'title:desc', label: 'За назвою (Я → А)' },
	{ value: 'price:asc', label: 'Спочатку дешевші' },
	{ value: 'price:desc', label: 'Спочатку дорожчі' },
	{ value: 'durationMinutes:asc', label: 'Спочатку коротші' },
	{ value: 'durationMinutes:desc', label: 'Спочатку довші' },
	{ value: 'category:asc', label: 'За категорією (А → Я)' },
	{ value: 'category:desc', label: 'За категорією (Я → А)' },
]

const VALID_SORT_VALUES = new Set(SORT_OPTIONS.map((option) => option.value))

const PAGE_LIMIT_OPTIONS = [
	{ value: '8', label: '8 на сторінці' },
	{ value: '12', label: '12 на сторінці' },
	{ value: '24', label: '24 на сторінці' },
	{ value: '48', label: '48 на сторінці' },
]

const VALID_PAGE_LIMITS = new Set([8, 12, 24, 48])

const SKELETON_ITEMS = Array.from({ length: 8 }, (_, idx) => `svc-skel-${idx}`)

const parsePriceInput = (rawValue) => {
	if (rawValue === null || rawValue === undefined) {
		return { value: undefined, isInvalid: false }
	}

	const normalized = String(rawValue).trim().replace(',', '.')
	if (normalized === '') {
		return { value: undefined, isInvalid: false }
	}

	const numeric = Number(normalized)
	if (!Number.isFinite(numeric) || numeric < 0) {
		return { value: undefined, isInvalid: true }
	}

	return { value: numeric, isInvalid: false }
}

const getPriceRangeError = (minParsed, maxParsed) => {
	if (minParsed.isInvalid || maxParsed.isInvalid) {
		return 'Вкажіть коректну невідʼємну суму.'
	}

	if (
		minParsed.value !== undefined &&
		maxParsed.value !== undefined &&
		minParsed.value > maxParsed.value
	) {
		return 'Мінімальна ціна не може перевищувати максимальну.'
	}

	return ''
}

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
					<div className="mt-4 h-8 w-full rounded-lg bg-subtle" />
				</Card>
			))}
		</div>
	)
}

function ServicesPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const userRole = useAuthStore((state) => state.user?.role)
	const isStaffUser = userRole === ROLES.VET || userRole === ROLES.ADMIN

	const urlSearch = searchParams.get('search') || ''
	const categoryId = searchParams.get('categoryId') || ''
	const urlMinPriceRaw = searchParams.get('minPrice') || ''
	const urlMaxPriceRaw = searchParams.get('maxPrice') || ''
	const rawSortBy = searchParams.get('sortBy') || DEFAULT_SORT_BY
	const rawSortOrder = searchParams.get('sortOrder') || DEFAULT_SORT_ORDER
	const rawSortKey = `${rawSortBy}:${rawSortOrder}`
	const sortKey = VALID_SORT_VALUES.has(rawSortKey)
		? rawSortKey
		: `${DEFAULT_SORT_BY}:${DEFAULT_SORT_ORDER}`
	const [sortBy, sortOrder] = sortKey.split(':')
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit)
		? rawLimit
		: SERVICES_PAGE_LIMIT
	const page = Math.max(1, Number(searchParams.get('page')) || 1)

	const [searchInput, setSearchInput] = useState(urlSearch)
	const [minPriceInput, setMinPriceInput] = useState(urlMinPriceRaw)
	const [maxPriceInput, setMaxPriceInput] = useState(urlMaxPriceRaw)

	const debouncedSearch = useDebounce(searchInput, 280)
	const debouncedMinPrice = useDebounce(minPriceInput, 300)
	const debouncedMaxPrice = useDebounce(maxPriceInput, 300)

	const liveMinParsed = parsePriceInput(minPriceInput)
	const liveMaxParsed = parsePriceInput(maxPriceInput)
	const livePriceError = getPriceRangeError(liveMinParsed, liveMaxParsed)

	const debouncedMinParsed = parsePriceInput(debouncedMinPrice)
	const debouncedMaxParsed = parsePriceInput(debouncedMaxPrice)
	const debouncedPriceError = getPriceRangeError(
		debouncedMinParsed,
		debouncedMaxParsed
	)

	const urlMinParsed = parsePriceInput(urlMinPriceRaw)
	const urlMaxParsed = parsePriceInput(urlMaxPriceRaw)
	const urlPriceError = getPriceRangeError(urlMinParsed, urlMaxParsed)

	const hasPriceError = Boolean(livePriceError || urlPriceError)

	useEffect(() => {
		const trimmedSearch = debouncedSearch.trim()
		const nextMinStr =
			!debouncedPriceError && debouncedMinParsed.value !== undefined
				? String(debouncedMinParsed.value)
				: ''
		const nextMaxStr =
			!debouncedPriceError && debouncedMaxParsed.value !== undefined
				? String(debouncedMaxParsed.value)
				: ''

		const shouldSyncSearch = trimmedSearch !== urlSearch
		const shouldSyncPrices =
			!debouncedPriceError &&
			(nextMinStr !== urlMinPriceRaw || nextMaxStr !== urlMaxPriceRaw)

		if (!shouldSyncSearch && !shouldSyncPrices) return

		setSearchParams(
			(prev) => {
				const next = new URLSearchParams(prev)

				if (shouldSyncSearch) {
					if (trimmedSearch) {
						next.set('search', trimmedSearch)
					} else {
						next.delete('search')
					}
				}

				if (shouldSyncPrices) {
					if (nextMinStr) {
						next.set('minPrice', nextMinStr)
					} else {
						next.delete('minPrice')
					}

					if (nextMaxStr) {
						next.set('maxPrice', nextMaxStr)
					} else {
						next.delete('maxPrice')
					}
				}

				next.set('page', '1')
				return next
			},
			{ replace: true }
		)
	}, [
		debouncedMaxParsed.value,
		debouncedMinParsed.value,
		debouncedPriceError,
		debouncedSearch,
		setSearchParams,
		urlMaxPriceRaw,
		urlMinPriceRaw,
		urlSearch,
	])

	const { data: categoriesResponse } = useServiceCategories({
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
	} = useServices(
		{
			page,
			limit,
			search: urlSearch || undefined,
			categoryId: categoryId || undefined,
			minPrice: hasPriceError ? undefined : urlMinParsed.value,
			maxPrice: hasPriceError ? undefined : urlMaxParsed.value,
			sortBy,
			sortOrder,
		},
		{
			enabled: !hasPriceError,
		}
	)

	const categories = categoriesResponse?.data?.serviceCategories ?? []
	const services = servicesResponse?.data?.services ?? []
	const pagination = servicesResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const isNonDefaultSort =
		sortBy !== DEFAULT_SORT_BY || sortOrder !== DEFAULT_SORT_ORDER
	const hasAnyActiveFilter = Boolean(
		searchInput.trim() ||
			urlSearch ||
			categoryId ||
			minPriceInput.trim() ||
			maxPriceInput.trim() ||
			urlMinPriceRaw ||
			urlMaxPriceRaw ||
			isNonDefaultSort
	)

	const handleSelectCategory = (nextCategoryId) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (nextCategoryId) {
				next.set('categoryId', nextCategoryId)
			} else {
				next.delete('categoryId')
			}
			next.set('page', '1')
			return next
		})
	}

	const handleSortChange = (event) => {
		const [nextSortBy, nextSortOrder] = event.target.value.split(':')
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			next.set('sortBy', nextSortBy)
			next.set('sortOrder', nextSortOrder)
			next.set('page', '1')
			return next
		})
	}

	const handlePageChange = (nextPage) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			next.set('page', String(nextPage))
			return next
		})
	}

	const handleLimitChange = (event) => {
		const nextLimit = Number(event.target.value)
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (nextLimit === SERVICES_PAGE_LIMIT) {
				next.delete('limit')
			} else {
				next.set('limit', String(nextLimit))
			}
			next.set('page', '1')
			return next
		})
	}

	const handleResetFilters = () => {
		setSearchInput('')
		setMinPriceInput('')
		setMaxPriceInput('')
		setSearchParams({})
	}

	const handleBookService = (service) => {
		useBookingStore.getState().prefillBooking({ service })
	}

	return (
		<section className="bg-page">
			<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
				<div className="max-w-2xl">
					<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
						Послуги клініки
					</h1>
					<p className="mt-3 text-base text-ink-muted">
						Прозорі тарифи та чітка тривалість прийому у 15-хвилинній сітці.
						Оберіть потрібну процедуру, щоб перейти до онлайн-запису.
					</p>
				</div>

				<Card
					padding="md"
					className="mt-8 space-y-4"
				>
					<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
						<div className="relative md:col-span-5">
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
							/>
							<Input
								value={searchInput}
								onChange={(event) => setSearchInput(event.target.value)}
								placeholder="Пошук за назвою або описом..."
								aria-label="Пошук послуги"
								className="pl-10 pr-9"
							/>
							{searchInput ? (
								<button
									type="button"
									onClick={() => setSearchInput('')}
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
							<div className="grid grid-cols-2 gap-2">
								<Input
									type="number"
									min="0"
									step="50"
									inputMode="decimal"
									value={minPriceInput}
									onChange={(event) => setMinPriceInput(event.target.value)}
									placeholder="Ціна від, грн"
									aria-label="Мінімальна ціна, грн"
									aria-invalid={Boolean(
										liveMinParsed.isInvalid || livePriceError
									)}
									className={cn(
										(liveMinParsed.isInvalid || livePriceError) &&
											'border-danger focus:border-danger focus:ring-danger/20'
									)}
								/>
								<Input
									type="number"
									min="0"
									step="50"
									inputMode="decimal"
									value={maxPriceInput}
									onChange={(event) => setMaxPriceInput(event.target.value)}
									placeholder="Ціна до, грн"
									aria-label="Максимальна ціна, грн"
									aria-invalid={Boolean(
										liveMaxParsed.isInvalid || livePriceError
									)}
									className={cn(
										(liveMaxParsed.isInvalid || livePriceError) &&
											'border-danger focus:border-danger focus:ring-danger/20'
									)}
								/>
							</div>

							{livePriceError ? (
								<p
									role="alert"
									className="mt-1.5 text-xs font-medium text-danger"
								>
									{livePriceError}
								</p>
							) : null}
						</div>

						<div className="md:col-span-3">
							<Select
								aria-label="Сортування послуг"
								value={sortKey}
								onChange={handleSortChange}
								options={SORT_OPTIONS}
							/>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3.5">
						<div
							role="group"
							aria-label="Фільтр за категорією"
							className="flex flex-wrap items-center gap-2"
						>
							<button
								type="button"
								aria-pressed={!categoryId}
								onClick={() => handleSelectCategory('')}
								className={cn(
									'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
									!categoryId
										? 'border-primary bg-primary text-primary-foreground'
										: 'border-border-subtle bg-subtle text-ink-muted hover:border-border-strong hover:text-ink'
								)}
							>
								Усі категорії
							</button>

							{categories.map((category) => {
								const isSelected = categoryId === category.id

								return (
									<button
										key={category.id}
										type="button"
										aria-pressed={isSelected}
										onClick={() => handleSelectCategory(category.id)}
										className={cn(
											'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
											isSelected
												? 'border-primary bg-primary text-primary-foreground'
												: 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
										)}
									>
										{category.color ? (
											<span
												aria-hidden="true"
												className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15 dark:border-white/25"
												style={{ backgroundColor: category.color }}
											/>
										) : null}
										<span>{category.name}</span>
									</button>
								)
							})}
						</div>

						{hasAnyActiveFilter ? (
							<Button
								variant="ghost"
								size="sm"
								leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
								onClick={handleResetFilters}
							>
								Скинути фільтри
							</Button>
						) : null}
					</div>
				</Card>

				{!isPending && !isError && !hasPriceError && services.length > 0 ? (
					<div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted tabular-nums sm:text-sm">
						<div className="flex flex-wrap items-center gap-3">
							<span>
								Знайдено послуг:{' '}
								<strong className="text-ink">{pagination.total}</strong>
								{pagination.totalPages > 1
									? ` · Сторінка ${pagination.page} з ${pagination.totalPages}`
									: ''}
							</span>

							{isFetching ? (
								<span className="inline-flex items-center gap-1.5 text-primary">
									<Loader2
										aria-hidden="true"
										className="h-3.5 w-3.5 animate-spin"
									/>
									<span>Оновлення...</span>
								</span>
							) : null}
						</div>

						<Select
							aria-label="Кількість послуг на сторінці"
							value={String(limit)}
							onChange={handleLimitChange}
							options={PAGE_LIMIT_OPTIONS}
							className="h-9 text-xs"
							containerClassName="w-40"
						/>
					</div>
				) : null}

				<div className="mt-6">
					{hasPriceError ? (
						<EmptyState
							icon={Stethoscope}
							title="Перевірте діапазон цін"
							description={livePriceError || urlPriceError}
							actionLabel="Скинути фільтри"
							onAction={handleResetFilters}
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
								onClick={() => refetch()}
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
							onAction={hasAnyActiveFilter ? handleResetFilters : undefined}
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
													onClick={() => handleBookService(service)}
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
										onPageChange={handlePageChange}
									/>
								</div>
							) : null}
						</>
					)}
				</div>
			</div>
		</section>
	)
}

export default ServicesPage
