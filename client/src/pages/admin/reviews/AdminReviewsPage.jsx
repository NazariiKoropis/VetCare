// External libraries
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	Loader2,
	Mail,
	MessageSquareText,
	RotateCcw,
	Search,
	Star,
	Stethoscope,
	Trash2,
	User,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useDeleteReview, useReviews } from '@hooks/useReviews.js'
import { useVet, useVets } from '@hooks/useVets.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { formatDate, formatFullName, formatVetName } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import SearchableSelect from '@ui/SearchableSelect.jsx'
import Select from '@ui/Select.jsx'

const DEFAULT_PAGE_LIMIT = 12
const PAGE_LIMIT_OPTIONS = [6, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)

const RATING_OPTIONS = [
	{ value: '5', label: '5 зірок' },
	{ value: '4', label: '4 зірки' },
	{ value: '3', label: '3 зірки' },
	{ value: '2', label: '2 зірки' },
	{ value: '1', label: '1 зірка' },
]

const SORT_OPTIONS = [
	{ value: 'createdAt:desc', label: 'Спочатку нові' },
	{ value: 'createdAt:asc', label: 'Спочатку старі' },
	{ value: 'rating:desc', label: 'Спочатку високі оцінки' },
	{ value: 'rating:asc', label: 'Спочатку низькі оцінки' },
]

const VALID_SORT_VALUES = new Set(SORT_OPTIONS.map((opt) => opt.value))

const RATING_STARS = [1, 2, 3, 4, 5]

function AdminReviewsPage() {
	const [searchParams, setSearchParams] = useSearchParams()

	const urlSearch = searchParams.get('search') || ''
	const vetFilter = searchParams.get('vetId') || ''
	const ratingFilter = searchParams.get('rating') || ''
	const rawSort = searchParams.get('sort') || 'createdAt:desc'
	const sortKey = VALID_SORT_VALUES.has(rawSort) ? rawSort : 'createdAt:desc'
	const [sortBy, sortOrder] = sortKey.split(':')
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState(urlSearch)
	const debouncedSearch = useDebounce(searchInput, 280)
	const [vetLookupQuery, setVetLookupQuery] = useState('')

	const [deletingReview, setDeletingReview] = useState(null)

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

	const {
		data: vetsResponse,
		isPending: isVetsPending,
		isFetching: isVetsFetching,
	} = useVets({
		page: 1,
		limit: 50,
		search: vetLookupQuery || undefined,
	})
	const { data: selectedVetResponse } = useVet(vetFilter, {
		enabled: Boolean(vetFilter),
	})

	const vetOptions = useMemo(
		() =>
			(vetsResponse?.data?.vets ?? []).map((vet) => ({
				value: vet.userId || vet.id,
				label: formatVetName(vet),
				subtitle: vet.specialization,
			})),
		[vetsResponse]
	)

	const selectedVetFallback = selectedVetResponse?.data?.vet
		? formatVetName(selectedVetResponse.data.vet)
		: ''

	const {
		data: reviewsResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = useReviews({
		page,
		limit,
		search: urlSearch || undefined,
		vetId: vetFilter || undefined,
		rating: ratingFilter ? Number(ratingFilter) : undefined,
		sortBy,
		sortOrder,
	})

	const deleteReviewMutation = useDeleteReview()

	const reviews = reviewsResponse?.data?.reviews ?? []
	const pagination = reviewsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const updateParams = (updates, options) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			for (const [key, value] of Object.entries(updates)) {
				if (value === '' || value === null || value === undefined) {
					next.delete(key)
				} else {
					next.set(key, String(value))
				}
			}
			return next
		}, options)
	}

	const hasActiveFilters = Boolean(
		vetFilter ||
			ratingFilter ||
			urlSearch ||
			searchInput.trim() ||
			sortKey !== 'createdAt:desc'
	)

	const handleResetFilters = () => {
		setSearchInput('')
		setSearchParams({ page: '1', limit: String(limit) })
	}

	const handleConfirmDelete = async () => {
		if (!deletingReview?.id) return
		try {
			const response = await deleteReviewMutation.mutateAsync(deletingReview.id)
			toast.success(response?.message || 'Відгук видалено, рейтинг перераховано')
			setDeletingReview(null)
		} catch (err) {
			toast.error(getErrorMessage(err, 'Не вдалося видалити відгук.'))
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="space-y-1.5">
				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Відгуки
				</h1>
				<p className="text-sm text-ink-muted">
					Модерація відгуків клієнтів. При видаленні відгуку рейтинг лікаря автоматично перераховується.
				</p>
			</div>

			{/* Filters */}
			<Card padding="md" className="space-y-4">
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
					<div className="relative xl:col-span-4">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							placeholder="Пошук за автором, лікарем або текстом..."
							aria-label="Пошук відгуків"
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => setSearchInput('')}
								aria-label="Очистити пошук"
								className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-subtle hover:text-ink"
							>
								<X className="h-3.5 w-3.5" />
							</button>
						) : null}
					</div>

					<div className="xl:col-span-3">
						<SearchableSelect
							ariaLabel="Фільтр за лікарем"
							icon={Stethoscope}
							isLoading={isVetsPending}
							isFetching={isVetsFetching}
							onSearchChange={setVetLookupQuery}
							selectedLabelFallback={selectedVetFallback}
							emptyOptionLabel="Усі лікарі"
							placeholder="Усі лікарі"
							allowClear
							searchPlaceholder="Пошук лікаря за імʼям..."
							options={vetOptions}
							value={vetFilter}
							onChange={(nextVetId) => updateParams({ vetId: nextVetId, page: 1 })}
						/>
					</div>

					<div className="xl:col-span-2">
						<Select
							aria-label="Фільтр за оцінкою"
							placeholder="Усі оцінки"
							options={RATING_OPTIONS}
							value={ratingFilter}
							onChange={(event) =>
								updateParams({ rating: event.target.value, page: 1 })
							}
						/>
					</div>

					<div className="xl:col-span-3">
						<Select
							aria-label="Сортування відгуків"
							options={SORT_OPTIONS}
							value={sortKey}
							onChange={(event) =>
								updateParams({ sort: event.target.value, page: 1 })
							}
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Усього відгуків:{' '}
							<strong className="font-semibold text-ink">
								{pagination.total}
							</strong>
						</span>
						{isFetching && !isPending ? (
							<Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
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
							options={PAGE_LIMIT_OPTIONS}
							onChange={(nextLimit) =>
								updateParams({ limit: nextLimit, page: 1 })
							}
						/>
					</div>
				</div>
			</Card>

			{/* List */}
			{isPending ? (
				<div className="space-y-3">
					{['ar-1', 'ar-2', 'ar-3', 'ar-4'].map((key) => (
						<Card key={key} className="h-32 animate-pulse bg-subtle/60" />
					))}
				</div>
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити відгуки."
					onRetry={refetch}
				/>
			) : reviews.length === 0 ? (
				<EmptyState
					icon={MessageSquareText}
					title="Відгуків не знайдено"
					description={
						hasActiveFilters
							? 'Спробуйте змінити параметри пошуку або скинути фільтри.'
							: 'Коли клієнти залишать відгуки після візитів, вони зʼявляться тут.'
					}
					actionLabel={hasActiveFilters ? 'Скинути фільтри' : undefined}
					onAction={hasActiveFilters ? handleResetFilters : undefined}
				/>
			) : (
				<div
					className={cn(
						'space-y-3 transition-opacity',
						isPlaceholderData && isFetching && 'opacity-70'
					)}
				>
					{reviews.map((review) => {
						const authorName = formatFullName(review.user)
						const vetName = formatVetName(review.vet)
						const vetId = review.vet?.userId || review.vetId
						const services = Array.isArray(review.services)
							? review.services
							: []

						return (
							<Card
								key={review.id}
								padding="md"
								className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
							>
								<div className="min-w-0 flex-1 space-y-2.5">
									<div className="flex flex-wrap items-center gap-2.5">
										<div
											aria-label={`Оцінка ${review.rating} з 5`}
											className="inline-flex items-center gap-0.5"
										>
											{RATING_STARS.map((starValue) => (
												<Star
													key={starValue}
													aria-hidden="true"
													className={cn(
														'h-4 w-4',
														starValue <= review.rating
															? 'fill-accent text-accent'
															: 'text-border-strong'
													)}
												/>
											))}
											<span className="ml-1.5 text-sm font-bold text-ink tabular-nums">
												{review.rating}.0
											</span>
										</div>

										<span className="text-xs text-ink-faint tabular-nums">
											{formatDate(review.createdAt)}
										</span>
									</div>

									{review.title ? (
										<h2 className="text-base font-bold text-ink">
											{review.title}
										</h2>
									) : null}

									{review.comment ? (
										<p className="text-sm leading-relaxed text-ink-muted">
											{review.comment}
										</p>
									) : (
										<p className="text-xs italic text-ink-faint">
											Без текстового коментаря
										</p>
									)}

									{services.length > 0 ? (
										<div className="flex flex-wrap items-center gap-1.5">
											{services.map((srv) => {
												const badgeStyle =
													typeof srv.category === 'object'
														? getHexBadgeStyle(srv.category?.color)
														: undefined
												return badgeStyle ? (
													<span
														key={srv.id}
														style={badgeStyle}
														className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
													>
														{srv.title}
													</span>
												) : (
													<Badge key={srv.id} variant="neutral" size="sm">
														{srv.title}
													</Badge>
												)
											})}
										</div>
									) : null}

									<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border-subtle pt-2.5 text-xs text-ink-muted">
										<span className="inline-flex items-center gap-1.5">
											<User aria-hidden="true" className="h-3.5 w-3.5 text-ink-faint" />
											Автор: <strong className="text-ink">{authorName}</strong>
										</span>
										{review.user?.email ? (
											<span className="inline-flex items-center gap-1.5">
												<Mail aria-hidden="true" className="h-3.5 w-3.5 text-ink-faint" />
												{review.user.email}
											</span>
										) : null}
										<span className="inline-flex items-center gap-1.5">
											<Stethoscope
												aria-hidden="true"
												className="h-3.5 w-3.5 text-ink-faint"
											/>
											Лікар:{' '}
											<Link
												to={`${ROUTES.VETS}/${encodeURIComponent(vetId)}`}
												className="font-semibold text-primary hover:underline"
											>
												{vetName}
											</Link>
										</span>
									</div>
								</div>

								<div className="flex shrink-0 items-center justify-end lg:pt-0">
									<Button
										size="sm"
										variant="ghost"
										leftIcon={<Trash2 className="h-4 w-4" />}
										onClick={() => setDeletingReview(review)}
										className="text-danger hover:bg-danger-soft hover:text-danger"
									>
										Видалити
									</Button>
								</div>
							</Card>
						)
					})}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={(nextPage) => updateParams({ page: nextPage })}
				disabled={isFetching}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingReview)}
				onClose={() => setDeletingReview(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити відгук?"
				description={`Ви впевнені, що хочете видалити відгук користувача «${
					deletingReview ? formatFullName(deletingReview.user) : ''
				}»? Рейтинг лікаря буде перераховано автоматично.`}
				confirmText="Видалити відгук"
				danger
				loading={deleteReviewMutation.isPending}
			/>
		</div>
	)
}

export default AdminReviewsPage
