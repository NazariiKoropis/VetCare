// External libraries
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServices } from '@hooks/useServices.js'
import { useTags } from '@hooks/useTags.js'
import { useVets } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'

// Components
import VetsCatalogGrid from '@pages/public/vets/sections/VetsCatalogGrid.jsx'
import VetsFilters from '@pages/public/vets/sections/VetsFilters.jsx'

const VETS_PAGE_LIMIT = 9
const DEFAULT_SORT_BY = 'rating'
const DEFAULT_SORT_ORDER = 'desc'

const VALID_SORT_VALUES = new Set([
	'rating:desc',
	'lastName:asc',
	'lastName:desc',
	'hireDate:asc',
	'hireDate:desc',
])

const MIN_RATING_OPTIONS = [
	{ value: '4', label: 'Від 4.0 ★' },
	{ value: '4.5', label: 'Від 4.5 ★' },
	{ value: '4.8', label: 'Від 4.8 ★' },
]

const VALID_MIN_RATINGS = new Set(['4', '4.5', '4.8'])

const PAGE_LIMIT_OPTIONS = [6, 9, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)

const getVetPlural = (count) => {
	const mod100 = count % 100
	if (mod100 >= 11 && mod100 <= 14) return 'лікарів'
	const mod10 = count % 10
	if (mod10 === 1) return 'лікаря'
	return 'лікарів'
}

function VetsPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const userRole = useAuthStore((state) => state.user?.role)
	const isStaffUser = userRole === ROLES.VET || userRole === ROLES.ADMIN

	const urlSearch = searchParams.get('search') || ''
	const rawTagParams = [
		...searchParams.getAll('tagIds'),
		...searchParams.getAll('tagId'),
	]
	const selectedTagIds = [
		...new Set(
			rawTagParams
				.flatMap((value) => value.split(','))
				.map((value) => value.trim())
				.filter(Boolean)
		),
	]
	const tagIdsParam =
		selectedTagIds.length > 0 ? [...selectedTagIds].sort().join(',') : undefined
	const serviceId = searchParams.get('serviceId') || ''
	const rawMinRating = searchParams.get('minRating') || ''
	const minRating = VALID_MIN_RATINGS.has(rawMinRating) ? rawMinRating : ''

	const rawSortBy = searchParams.get('sortBy') || DEFAULT_SORT_BY
	const rawSortOrder = searchParams.get('sortOrder') || DEFAULT_SORT_ORDER
	const rawSortKey = `${rawSortBy}:${rawSortOrder}`
	const sortKey = VALID_SORT_VALUES.has(rawSortKey)
		? rawSortKey
		: `${DEFAULT_SORT_BY}:${DEFAULT_SORT_ORDER}`
	const [sortBy, sortOrder] = sortKey.split(':')
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : VETS_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState(urlSearch)
	const debouncedSearch = useDebounce(searchInput, 280)

	useEffect(() => {
		const trimmed = debouncedSearch.trim()
		if (trimmed === urlSearch) return

		setSearchParams(
			(prev) => {
				const next = new URLSearchParams(prev)
				if (trimmed) {
					next.set('search', trimmed)
				} else {
					next.delete('search')
				}
				next.set('page', '1')
				return next
			},
			{ replace: true }
		)
	}, [debouncedSearch, setSearchParams, urlSearch])

	const { data: tagsResponse, isPending: isTagsPending } = useTags({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const { data: servicesResponse } = useServices({
		page: 1,
		limit: 100,
		sortBy: 'title',
		sortOrder: 'asc',
	})

	const {
		data: vetsResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = useVets({
		page,
		limit,
		search: urlSearch || undefined,
		tagIds: tagIdsParam,
		serviceId: serviceId || undefined,
		minRating: minRating || undefined,
		sortBy,
		sortOrder,
	})

	const tags = tagsResponse?.data?.tags ?? []
	const tagsById = new Map(tags.map((tag) => [tag.id, tag]))
	const selectedTags = selectedTagIds
		.map((id) => tagsById.get(id))
		.filter(Boolean)
	const servicesList = servicesResponse?.data?.services ?? []
	const vets = vetsResponse?.data?.vets ?? []
	const pagination = vetsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const serviceOptions = servicesList.map((svc) => ({
		value: svc.id,
		label: svc.title,
	}))

	const selectedService = serviceId
		? servicesList.find((svc) => svc.id === serviceId) || null
		: null

	const isNonDefaultSort =
		sortBy !== DEFAULT_SORT_BY || sortOrder !== DEFAULT_SORT_ORDER
	const hasAnyActiveFilter = Boolean(
		searchInput.trim() ||
			urlSearch ||
			selectedTagIds.length > 0 ||
			serviceId ||
			minRating ||
			isNonDefaultSort
	)

	const updateParamAndResetPage = (key, value) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (value) {
				next.set(key, value)
			} else {
				next.delete(key)
			}
			next.set('page', '1')
			return next
		})
	}

	const handleTagIdsChange = (nextTagIds) => {
		const uniqueIds = [...new Set(nextTagIds.filter(Boolean))]
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			next.delete('tagId')
			if (uniqueIds.length > 0) {
				next.set('tagIds', uniqueIds.join(','))
			} else {
				next.delete('tagIds')
			}
			next.set('page', '1')
			return next
		})
	}

	const handleRemoveTag = (idToRemove) => {
		handleTagIdsChange(selectedTagIds.filter((id) => id !== idToRemove))
	}

	const handleClearTags = () => {
		handleTagIdsChange([])
	}

	const handleLimitChange = (nextLimit) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (
				!VALID_PAGE_LIMITS.has(nextLimit) ||
				nextLimit === VETS_PAGE_LIMIT
			) {
				next.delete('limit')
			} else {
				next.set('limit', String(nextLimit))
			}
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

	const handleResetFilters = () => {
		setSearchInput('')
		setSearchParams({})
	}

	const totalCount = pagination.total ?? vets.length
	const shownSummary = `Показано ${vets.length} з ${totalCount} ${getVetPlural(totalCount)}`

	return (
		<section className="bg-page">
			<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
				<div className="max-w-2xl">
					<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
						Наші ветеринари
					</h1>
					<p className="mt-3 text-base text-ink-muted">
						Команда досвідчених спеціалістів VetCare. Оберіть лікаря за напрямком
						або послугою, щоб переглянути графік і записатися на прийом.
					</p>
				</div>

				<VetsFilters
					searchInput={searchInput}
					onSearchChange={setSearchInput}
					tags={tags}
					isTagsPending={isTagsPending}
					selectedTagIds={selectedTagIds}
					selectedTags={selectedTags}
					onTagIdsChange={handleTagIdsChange}
					onRemoveTag={handleRemoveTag}
					onClearTags={handleClearTags}
					serviceId={serviceId}
					serviceOptions={serviceOptions}
					onServiceChange={(value) =>
						updateParamAndResetPage('serviceId', value)
					}
					minRating={minRating}
					minRatingOptions={MIN_RATING_OPTIONS}
					onMinRatingChange={(value) =>
						updateParamAndResetPage('minRating', value)
					}
					shownSummary={shownSummary}
					isUpdating={isFetching && isPlaceholderData}
					hasAnyActiveFilter={hasAnyActiveFilter}
					onResetFilters={handleResetFilters}
					limit={limit}
					pageLimitOptions={PAGE_LIMIT_OPTIONS}
					onLimitChange={handleLimitChange}
				/>

				<VetsCatalogGrid
					vets={vets}
					pagination={pagination}
					isPending={isPending}
					isError={isError}
					error={error}
					isPlaceholderData={isPlaceholderData}
					hasAnyActiveFilter={hasAnyActiveFilter}
					isStaffUser={isStaffUser}
					selectedService={selectedService}
					onRefetch={() => refetch()}
					onResetFilters={handleResetFilters}
					onPageChange={handlePageChange}
				/>
			</div>
		</section>
	)
}

export default VetsPage
