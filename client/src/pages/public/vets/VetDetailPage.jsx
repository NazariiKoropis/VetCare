// External libraries
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
	ArrowLeft,
	ArrowRight,
	BriefcaseMedical,
	CalendarCheck,
	CalendarClock,
	MessageSquare,
	RefreshCw,
	Star,
	UserX,
} from 'lucide-react'

// API & hooks
import { useVetReviews } from '@hooks/useReviews.js'
import { useVet } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import {
	formatDate,
	formatDuration,
	formatPrice,
} from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Pagination from '@ui/Pagination.jsx'

const REVIEWS_PER_PAGE = 5
const DEFAULT_VISIBLE_SHIFTS = 7

const getVetFullName = (vet) => {
	const fullName = [vet?.user?.firstName, vet?.user?.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || 'Ветеринар'
}

const getVetInitials = (vet) => {
	const first = vet?.user?.firstName?.trim()?.charAt(0) || ''
	const last = vet?.user?.lastName?.trim()?.charAt(0) || ''
	const initials = `${first}${last}`.toUpperCase()

	return initials || 'ВЛ'
}

const getAuthorName = (user) => {
	const fullName = [user?.firstName, user?.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || 'Клієнт клініки'
}

const toDateOnlyString = (dateValue) => {
	if (!dateValue) return ''
	if (typeof dateValue === 'string') return dateValue.slice(0, 10)
	if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
		return dateValue.toISOString().slice(0, 10)
	}
	return ''
}

function VetDetailSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження профілю лікаря"
			className="space-y-6 animate-pulse"
		>
			<div className="h-9 w-36 rounded-xl bg-subtle" />
			<Card padding="lg">
				<div className="flex flex-col gap-6 sm:flex-row sm:items-center">
					<div className="h-24 w-24 shrink-0 rounded-full bg-subtle" />
					<div className="flex-1 space-y-3">
						<div className="h-7 w-56 rounded-lg bg-subtle" />
						<div className="h-4 w-44 rounded bg-subtle" />
						<div className="flex gap-2">
							<div className="h-6 w-20 rounded-full bg-subtle" />
							<div className="h-6 w-24 rounded-full bg-subtle" />
						</div>
					</div>
				</div>
			</Card>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div className="space-y-4 lg:col-span-8">
					<div className="h-48 rounded-2xl bg-subtle" />
					<div className="h-48 rounded-2xl bg-subtle" />
				</div>
				<div className="h-64 rounded-2xl bg-subtle lg:col-span-4" />
			</div>
		</div>
	)
}

function VetDetailPage() {
	const { id } = useParams()
	const userRole = useAuthStore((state) => state.user?.role)
	const isStaffUser = userRole === ROLES.VET || userRole === ROLES.ADMIN

	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)
	const [reviewsPage, setReviewsPage] = useState(1)
	const [showAllShifts, setShowAllShifts] = useState(false)

	const {
		data: vetResponse,
		isPending: isVetPending,
		isError: isVetError,
		error: vetError,
		refetch: refetchVet,
	} = useVet(id)

	const vet = vetResponse?.data?.vet
	const resolvedVetId = vet?.userId || vet?.id || id

	const {
		data: reviewsResponse,
		isPending: isReviewsPending,
		isError: isReviewsError,
		error: reviewsError,
		isPlaceholderData: isReviewsPlaceholderData,
		refetch: refetchReviews,
	} = useVetReviews(
		resolvedVetId,
		{
			page: reviewsPage,
			limit: REVIEWS_PER_PAGE,
			sortBy: 'createdAt',
			sortOrder: 'desc',
		},
		{
			enabled: Boolean(vet?.userId),
		}
	)

	const vetErrorStatus = vetError?.response?.status
	const isNotFound =
		vetErrorStatus === 404 ||
		vetErrorStatus === 400 ||
		(!isVetPending && !isVetError && !vet)

	if (isVetPending) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
					<VetDetailSkeleton />
				</div>
			</section>
		)
	}

	if (isNotFound) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
					<EmptyState
						icon={UserX}
						title="Профіль лікаря не знайдено"
						description="Можливо, спеціаліста видалено або посилання містить некоректний ідентифікатор."
						action={
							<div className="flex flex-wrap justify-center gap-3">
								<Button
									type="link"
									to={ROUTES.VETS}
									leftIcon={<ArrowLeft className="h-4 w-4" />}
								>
									До списку лікарів
								</Button>
								<Button
									type="link"
									to={ROUTES.HOME}
									variant="outline"
								>
									На головну
								</Button>
							</div>
						}
					/>
				</div>
			</section>
		)
	}

	if (isVetError) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
					<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
						<p className="text-sm text-ink-muted">
							{getErrorMessage(
								vetError,
								'Не вдалося завантажити профіль ветеринара.'
							)}
						</p>
						<Button
							variant="outline"
							size="sm"
							leftIcon={<RefreshCw className="h-4 w-4" />}
							onClick={() => refetchVet()}
						>
							Спробувати ще раз
						</Button>
					</Card>
				</div>
			</section>
		)
	}

	const fullName = getVetFullName(vet)
	const initials = getVetInitials(vet)
	const resolvedPhotoUrl = getMediaUrl(vet.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const tags = Array.isArray(vet.tags) ? vet.tags : []
	const services = Array.isArray(vet.services) ? vet.services : []
	const schedules = Array.isArray(vet.schedules) ? vet.schedules : []
	const visibleSchedules = showAllShifts
		? schedules
		: schedules.slice(0, DEFAULT_VISIBLE_SHIFTS)

	const numericRating = Number(vet.rating)
	const hasRating = Number.isFinite(numericRating) && numericRating > 0

	const reviews = reviewsResponse?.data?.reviews ?? []
	const reviewsPagination = reviewsResponse?.data?.pagination ?? {
		page: 1,
		total: 0,
		totalPages: 1,
	}

	const handlePrefillBooking = ({ service = null, date = '' } = {}) => {
		useBookingStore.getState().prefillBooking({ vet, service, date })
	}

	const buildBookingUrl = ({ serviceId = '', date = '' } = {}) => {
		const params = new URLSearchParams()
		if (resolvedVetId) params.set('vetId', resolvedVetId)
		if (serviceId) params.set('serviceId', serviceId)
		if (date) params.set('date', date)
		const query = params.toString()
		return query ? `${ROUTES.CLIENT.BOOKING}?${query}` : ROUTES.CLIENT.BOOKING
	}

	return (
		<section className="bg-page">
			<div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
				<div>
					<Button
						type="link"
						to={ROUTES.VETS}
						variant="ghost"
						size="sm"
						leftIcon={<ArrowLeft className="h-4 w-4" />}
					>
						Усі лікарі
					</Button>
				</div>

				{/* Profile Header */}
				<Card padding="lg">
					<div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
						<div className="flex flex-col gap-5 sm:flex-row sm:items-start">
							<div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-primary-soft sm:h-28 sm:w-28">
								{showPhoto ? (
									<img
										src={resolvedPhotoUrl}
										alt={fullName}
										onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
										className="h-full w-full object-cover"
									/>
								) : (
									<span className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary">
										{initials}
									</span>
								)}
							</div>

							<div className="min-w-0 space-y-3">
								<div>
									<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
										{fullName}
									</h1>
									{vet.specialization ? (
										<p className="mt-1 text-base font-medium text-ink-muted">
											{vet.specialization}
										</p>
									) : null}
								</div>

								<div className="flex flex-wrap items-center gap-3 text-sm tabular-nums">
									<span className="inline-flex items-center gap-1.5 font-semibold text-ink">
										<Star
											aria-hidden="true"
											className="h-4 w-4 fill-accent text-accent"
										/>
										<span>
											{hasRating ? numericRating.toFixed(1) : 'Новий лікар'}
										</span>
									</span>

									{!isReviewsPending && !isReviewsError ? (
										<span className="text-ink-muted">
											({reviewsPagination.total} відгуків)
										</span>
									) : null}

									{vet.hireDate ? (
										<span className="text-ink-muted">
											· У команді з {formatDate(vet.hireDate)}
										</span>
									) : null}
								</div>

								{tags.length > 0 ? (
									<div className="flex flex-wrap gap-1.5 pt-0.5">
										{tags.map((tag) => {
											const customStyle = getHexBadgeStyle(tag.color)
											return (
												<Badge
													key={tag.id || tag.name}
													variant={customStyle ? 'neutral' : 'primary'}
													size="md"
													style={customStyle}
													className={cn('font-semibold', customStyle && 'border')}
												>
													{tag.name}
												</Badge>
											)
										})}
									</div>
								) : null}

								{vet.bio ? (
									<p className="max-w-2xl pt-1 text-sm leading-relaxed text-ink-muted sm:text-base">
										{vet.bio}
									</p>
								) : null}
							</div>
						</div>

						{!isStaffUser ? (
							<div className="shrink-0">
								<Button
									type="link"
									to={buildBookingUrl()}
									size="lg"
									rightIcon={<ArrowRight className="h-4 w-4" />}
									onClick={() => handlePrefillBooking()}
									className="w-full md:w-auto"
								>
									Записатися до лікаря
								</Button>
							</div>
						) : null}
					</div>
				</Card>

				<div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
					{/* Left column: Services & Reviews */}
					<div className="space-y-8 lg:col-span-8">
						{/* Vet services */}
						<section aria-labelledby="vet-services-heading">
							<div className="mb-4 flex items-center justify-between gap-2">
								<h2
									id="vet-services-heading"
									className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
								>
									Послуги лікаря
								</h2>
								<span className="text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
									{services.length} доступно
								</span>
							</div>

							{services.length === 0 ? (
								<EmptyState
									icon={BriefcaseMedical}
									title="Послуги ще не призначені"
									description="Адміністратор клініки незабаром оновить перелік послуг для цього спеціаліста."
								/>
							) : (
								<div className="space-y-3">
									{services.map((service) => {
										const categoryName =
											typeof service.category === 'string'
												? service.category
												: service.category?.name || ''
										const categoryColor =
											typeof service.category === 'object'
												? service.category?.color
												: ''
										const customCategoryStyle = getHexBadgeStyle(categoryColor)

										return (
											<Card
												key={service.id}
												padding="md"
												className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
											>
												<div className="min-w-0 flex-1 space-y-2">
													<div className="flex flex-wrap items-center gap-2">
														<h3 className="text-base font-bold tracking-tight text-ink">
															{service.title}
														</h3>
														{categoryName ? (
															<Badge
																variant={
																	customCategoryStyle ? 'neutral' : 'primary'
																}
																size="sm"
																style={customCategoryStyle}
																className={cn(
																	'font-semibold',
																	customCategoryStyle && 'border'
																)}
															>
																{categoryName}
															</Badge>
														) : null}
													</div>

													{service.description ? (
														<p className="text-sm leading-relaxed text-ink-muted">
															{service.description}
														</p>
													) : null}
												</div>

												<div className="flex shrink-0 items-center justify-between gap-4 border-t border-border-subtle pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
													<div className="text-left sm:text-right tabular-nums">
														<p className="text-lg font-bold tracking-tight text-ink">
															{formatPrice(service.price, 'грн')}
														</p>
														<p className="text-xs text-ink-muted">
															{formatDuration(service.durationMinutes)}
														</p>
													</div>

													{!isStaffUser ? (
														<Button
															type="link"
															to={buildBookingUrl({ serviceId: service.id })}
															size="sm"
															variant="secondary"
															onClick={() =>
																handlePrefillBooking({ service })
															}
															className="border-transparent bg-primary-soft px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
														>
															Записатися
														</Button>
													) : null}
												</div>
											</Card>
										)
									})}
								</div>
							)}
						</section>

						{/* Vet reviews */}
						<section aria-labelledby="vet-reviews-heading">
							<div className="mb-4 flex items-center justify-between gap-2">
								<h2
									id="vet-reviews-heading"
									className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
								>
									Відгуки власників
								</h2>
								{!isReviewsPending && !isReviewsError ? (
									<span className="text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
										Усього: {reviewsPagination.total}
									</span>
								) : null}
							</div>

							{isReviewsPending ? (
								<div className="space-y-3 animate-pulse">
									<div className="h-32 rounded-2xl bg-subtle" />
									<div className="h-32 rounded-2xl bg-subtle" />
								</div>
							) : isReviewsError ? (
								<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
									<p className="text-sm text-ink-muted">
										{getErrorMessage(
											reviewsError,
											'Не вдалося завантажити відгуки.'
										)}
									</p>
									<Button
										variant="outline"
										size="sm"
										leftIcon={<RefreshCw className="h-4 w-4" />}
										onClick={() => refetchReviews()}
									>
										Повторити
									</Button>
								</Card>
							) : reviews.length === 0 ? (
								<EmptyState
									icon={MessageSquare}
									title="Відгуків поки немає"
									description="Відгук можна залишити в особистому кабінеті після завершеного прийому у цього спеціаліста."
								/>
							) : (
								<div className="space-y-4">
									<div
										className={cn(
											'space-y-3 transition-opacity duration-150',
											isReviewsPlaceholderData && 'opacity-65'
										)}
									>
										{reviews.map((review) => {
											const reviewServices = Array.isArray(review.services)
												? review.services
												: []

											return (
												<Card
													key={review.id}
													padding="md"
													className="space-y-3"
												>
													<div className="flex flex-wrap items-start justify-between gap-2">
														<div>
															<p className="text-sm font-semibold text-ink">
																{getAuthorName(review.user)}
															</p>
															<p className="text-xs text-ink-faint tabular-nums">
																{formatDate(review.createdAt)}
															</p>
														</div>

														<div
															aria-label={`Оцінка ${review.rating} з 5`}
															className="inline-flex items-center gap-1 text-sm font-semibold text-ink tabular-nums"
														>
															{Array.from({ length: 5 }, (_, index) => (
																<Star
																	key={index}
																	aria-hidden="true"
																	className={cn(
																		'h-4 w-4',
																		index < Number(review.rating)
																			? 'fill-accent text-accent'
																			: 'text-border-strong'
																	)}
																/>
															))}
															<span className="ml-1">{review.rating}</span>
														</div>
													</div>

													{review.title ? (
														<h3 className="text-sm font-bold text-ink sm:text-base">
															{review.title}
														</h3>
													) : null}

													{review.comment ? (
														<p className="text-sm leading-relaxed text-ink-muted">
															{review.comment}
														</p>
													) : null}

													{reviewServices.length > 0 ? (
														<div className="flex flex-wrap gap-1.5 pt-1">
															{reviewServices.map((svc) => (
																<Badge
																	key={svc.id || svc.title}
																	variant="neutral"
																	size="sm"
																>
																	{svc.title}
																</Badge>
															))}
														</div>
													) : null}
												</Card>
											)
										})}
									</div>

									{reviewsPagination.totalPages > 1 ? (
										<Pagination
											page={reviewsPagination.page}
											totalPages={reviewsPagination.totalPages}
											disabled={isReviewsPlaceholderData}
											onPageChange={setReviewsPage}
										/>
									) : null}
								</div>
							)}
						</section>
					</div>

					{/* Right column: Upcoming schedules */}
					<aside className="lg:col-span-4">
						<Card
							padding="md"
							className="lg:sticky lg:top-24"
						>
							<div className="flex items-center gap-2.5">
								<span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
									<CalendarClock
										aria-hidden="true"
										className="h-4.5 w-4.5"
									/>
								</span>
								<div>
									<h2 className="text-base font-bold tracking-tight text-ink">
										Найближчі зміни
									</h2>
									<p className="text-xs text-ink-muted">
										Графік прийому спеціаліста
									</p>
								</div>
							</div>

							{schedules.length === 0 ? (
								<div className="mt-5 rounded-xl border border-dashed border-border-strong bg-subtle px-4 py-6 text-center">
									<CalendarCheck
										aria-hidden="true"
										className="mx-auto h-6 w-6 text-ink-faint"
									/>
									<p className="mt-2 text-sm font-medium text-ink">
										Немає запланованих змін
									</p>
									<p className="mt-1 text-xs text-ink-muted">
										На найближчі дні робочий графік ще не додано.
									</p>
								</div>
							) : (
								<div className="mt-5 space-y-2.5">
									<ul className="space-y-2">
										{visibleSchedules.map((shift) => {
											const dateStr = toDateOnlyString(shift.date)
											const weekdayLabel = formatDate(shift.date, {
												weekday: 'short',
												day: '2-digit',
												month: 'short',
												year: undefined,
											})

											return (
												<li
													key={shift.id || dateStr}
													className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-page px-3.5 py-2.5 text-sm"
												>
													<div className="min-w-0">
														<p className="font-semibold text-ink capitalize">
															{weekdayLabel}
														</p>
														<p className="text-xs text-ink-muted tabular-nums">
															{shift.startTime} – {shift.endTime}
															{shift.breakStart && shift.breakEnd
																? ` (перерва ${shift.breakStart}–${shift.breakEnd})`
																: ''}
														</p>
													</div>

													{!isStaffUser && dateStr ? (
														<Button
															type="link"
															to={buildBookingUrl({ date: dateStr })}
															size="sm"
															variant="ghost"
															onClick={() =>
																handlePrefillBooking({ date: dateStr })
															}
															className="shrink-0 text-primary"
														>
															Обрати
														</Button>
													) : null}
												</li>
											)
										})}
									</ul>

									{schedules.length > DEFAULT_VISIBLE_SHIFTS ? (
										<Button
											variant="outline"
											size="sm"
											fullWidth
											onClick={() => setShowAllShifts((prev) => !prev)}
										>
											{showAllShifts
												? 'Згорнути розклад'
												: `Показати всі (${schedules.length})`}
										</Button>
									) : null}
								</div>
							)}
						</Card>
					</aside>
				</div>
			</div>
		</section>
	)
}

export default VetDetailPage
