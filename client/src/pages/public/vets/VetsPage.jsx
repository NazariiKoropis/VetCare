// External libraries
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	Loader2,
	RefreshCw,
	RotateCcw,
	Search,
	Users,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServices } from '@hooks/useServices.js'
import { useTags } from '@hooks/useTags.js'
import { useVets } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import TagMultiSelect from '@components/vets/TagMultiSelect.jsx'
import VetCard from '@components/vets/VetCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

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

const SKELETON_ITEMS = Array.from({ length: 6 }, (_, idx) => `vet-skel-${idx}`)

const getVetPlural = (count) => {
	const mod100 = count % 100
	if (mod100 >= 11 && mod100 <= 14) return 'лікарів'
	const mod10 = count % 10
	if (mod10 === 1) return 'лікаря'
	return 'лікарів'
}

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
		limit: VETS_PAGE_LIMIT,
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
		limit: VETS_PAGE_LIMIT,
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
						Команда досвідчених спеціалістів VetCare. Оберіть лікаря за
						напрямком або послугою, щоб переглянути графік і записатися на
						прийом.
					</p>
				</div>

				<Card
					padding="md"
					className="mt-8 space-y-4"
				>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
						<div className="relative sm:col-span-2 lg:col-span-4">
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
							/>
							<Input
								value={searchInput}
								onChange={(event) => setSearchInput(event.target.value)}
								placeholder="Пошук за імʼям чи спеціалізацією..."
								aria-label="Пошук ветеринара"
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

						<div className="lg:col-span-3">
							<TagMultiSelect
								tags={tags}
								selectedIds={selectedTagIds}
								onChange={handleTagIdsChange}
								isLoading={isTagsPending}
							/>
						</div>

						<div className="lg:col-span-3">
							<Select
								aria-label="Фільтр за послугою"
								placeholder="Усі послуги"
								value={serviceId}
								onChange={(event) =>
									updateParamAndResetPage('serviceId', event.target.value)
								}
								options={serviceOptions}
							/>
						</div>

						<div className="lg:col-span-2">
							<Select
								aria-label="Фільтр за рейтингом"
								placeholder="Рейтинг: усі"
								value={minRating}
								onChange={(event) =>
									updateParamAndResetPage('minRating', event.target.value)
								}
								options={MIN_RATING_OPTIONS}
							/>
						</div>
					</div>

					{selectedTags.length > 0 ? (
						<div
							aria-label="Обрані теги"
							className="flex flex-wrap items-center gap-2"
						>
							{selectedTags.map((tag) => {
								const customTagStyle = getHexBadgeStyle(tag.color)
								return (
									<span
										key={tag.id}
										style={customTagStyle}
										className={cn(
											'inline-flex items-center gap-1.5 rounded-full border py-1 pr-2 pl-3 text-xs font-semibold',
											!customTagStyle &&
												'border-primary/25 bg-primary-soft text-primary'
										)}
									>
										<span>{tag.name}</span>
										<button
											type="button"
											onClick={() => handleRemoveTag(tag.id)}
											aria-label={`Прибрати тег ${tag.name}`}
											className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:hover:bg-white/15"
										>
											<X
												aria-hidden="true"
												className="h-3 w-3"
											/>
										</button>
									</span>
								)
							})}

							<button
								type="button"
								onClick={handleClearTags}
								className="cursor-pointer px-1.5 py-1 text-xs font-semibold text-ink-muted transition-colors hover:text-primary focus:outline-none focus-visible:underline"
							>
								Очистити теги
							</button>
						</div>
					) : null}

					<div className="hidden items-center justify-between gap-4 border-t border-border-subtle pt-3 text-sm md:flex">
						<span className="inline-flex items-center gap-1.5 text-ink-muted tabular-nums">
							{shownSummary}
							{isFetching && isPlaceholderData ? (
								<Loader2
									aria-label="Оновлення списку"
									className="h-3.5 w-3.5 animate-spin text-primary"
								/>
							) : null}
						</span>

						<button
							type="button"
							onClick={handleResetFilters}
							disabled={!hasAnyActiveFilter}
							className={cn(
								'inline-flex items-center gap-1.5 font-semibold transition-colors duration-150 focus:outline-none focus-visible:underline',
								hasAnyActiveFilter
									? 'cursor-pointer text-ink hover:text-primary'
									: 'cursor-default text-ink-faint opacity-55'
							)}
						>
							<RotateCcw
								aria-hidden="true"
								className="h-3.5 w-3.5"
							/>
							<span>Скинути фільтри</span>
						</button>
					</div>
				</Card>

				<div className="mt-5 flex items-center justify-between gap-3 text-sm md:hidden">
					<span className="inline-flex items-center gap-1.5 text-ink-muted tabular-nums">
						{shownSummary}
						{isFetching && isPlaceholderData ? (
							<Loader2
								aria-label="Оновлення списку"
								className="h-3.5 w-3.5 animate-spin text-primary"
							/>
						) : null}
					</span>

					<button
						type="button"
						onClick={handleResetFilters}
						disabled={!hasAnyActiveFilter}
						className={cn(
							'font-semibold transition-colors duration-150',
							hasAnyActiveFilter
								? 'cursor-pointer text-primary hover:text-primary-hover'
								: 'cursor-default text-ink-faint opacity-55'
						)}
					>
						Скинути
					</button>
				</div>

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
								onClick={() => refetch()}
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
							onAction={hasAnyActiveFilter ? handleResetFilters : undefined}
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

export default VetsPage
