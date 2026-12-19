// External libraries
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServiceCategories } from '@hooks/useServiceCategories.js'
import { useServices } from '@hooks/useServices.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'

// Components
import ServicesCatalogGrid from '@pages/public/services/sections/ServicesCatalogGrid.jsx'
import ServicesFilters from '@pages/public/services/sections/ServicesFilters.jsx'
import ServicesResultsBar from '@pages/public/services/sections/ServicesResultsBar.jsx'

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

const PAGE_LIMIT_OPTIONS = [8, 12, 24, 48]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)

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

function ServicesPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const userRole = useAuthStore((state) => state.user?.role)
	const isStaffUser = userRole === ROLES.VET || userRole === ROLES.ADMIN

	const urlSearch = searchParams.get('search') || ''
	const rawCategoryParams = [
		...searchParams.getAll('categoryIds'),
		...searchParams.getAll('categoryId'),
	]
	const selectedCategoryIds = [
		...new Set(
			rawCategoryParams
				.flatMap((value) => value.split(','))
				.map((value) => value.trim())
				.filter(Boolean)
		),
	]
	const categoryIdsParam =
		selectedCategoryIds.length > 0
			? [...selectedCategoryIds].sort().join(',')
			: undefined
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
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : SERVICES_PAGE_LIMIT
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
	} = useServices(
		{
			page,
			limit,
			search: urlSearch || undefined,
			categoryIds: categoryIdsParam,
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
	const categoriesById = new Map(categories.map((cat) => [cat.id, cat]))
	const selectedCategories = selectedCategoryIds
		.map((id) => categoriesById.get(id))
		.filter(Boolean)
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
			selectedCategoryIds.length > 0 ||
			minPriceInput.trim() ||
			maxPriceInput.trim() ||
			urlMinPriceRaw ||
			urlMaxPriceRaw ||
			isNonDefaultSort
	)

	const handleCategoryIdsChange = (nextCategoryIds) => {
		const uniqueIds = [...new Set(nextCategoryIds.filter(Boolean))]
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			next.delete('categoryId')
			if (uniqueIds.length > 0) {
				next.set('categoryIds', uniqueIds.join(','))
			} else {
				next.delete('categoryIds')
			}
			next.set('page', '1')
			return next
		})
	}

	const handleRemoveCategory = (idToRemove) => {
		handleCategoryIdsChange(
			selectedCategoryIds.filter((id) => id !== idToRemove)
		)
	}

	const handleClearCategories = () => {
		handleCategoryIdsChange([])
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

	const handleLimitChange = (nextLimit) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (
				!VALID_PAGE_LIMITS.has(nextLimit) ||
				nextLimit === SERVICES_PAGE_LIMIT
			) {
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
		useBookingStore.getState().setService(service)
	}

	const showResultsBar =
		!isPending && !isError && !hasPriceError && services.length > 0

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

				<ServicesFilters
					searchInput={searchInput}
					onSearchChange={setSearchInput}
					minPriceInput={minPriceInput}
					onMinPriceChange={setMinPriceInput}
					maxPriceInput={maxPriceInput}
					onMaxPriceChange={setMaxPriceInput}
					liveMinInvalid={liveMinParsed.isInvalid}
					liveMaxInvalid={liveMaxParsed.isInvalid}
					livePriceError={livePriceError}
					sortKey={sortKey}
					sortOptions={SORT_OPTIONS}
					onSortChange={handleSortChange}
					categories={categories}
					isCategoriesPending={isCategoriesPending}
					selectedCategoryIds={selectedCategoryIds}
					selectedCategories={selectedCategories}
					onCategoryIdsChange={handleCategoryIdsChange}
					onRemoveCategory={handleRemoveCategory}
					onClearCategories={handleClearCategories}
					hasAnyActiveFilter={hasAnyActiveFilter}
					onResetFilters={handleResetFilters}
				/>

				{showResultsBar ? (
					<ServicesResultsBar
						pagination={pagination}
						isFetching={isFetching}
						limit={limit}
						pageLimitOptions={PAGE_LIMIT_OPTIONS}
						onLimitChange={handleLimitChange}
					/>
				) : null}

				<ServicesCatalogGrid
					services={services}
					pagination={pagination}
					isPending={isPending}
					isError={isError}
					error={error}
					isPlaceholderData={isPlaceholderData}
					hasPriceError={hasPriceError}
					priceErrorMessage={livePriceError || urlPriceError}
					hasAnyActiveFilter={hasAnyActiveFilter}
					isStaffUser={isStaffUser}
					onRefetch={() => refetch()}
					onResetFilters={handleResetFilters}
					onBookService={handleBookService}
					onPageChange={handlePageChange}
				/>
			</div>
		</section>
	)
}

export default ServicesPage
