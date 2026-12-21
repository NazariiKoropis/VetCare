// External libraries
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	CalendarClock,
	CalendarPlus,
	Eye,
	FileHeart,
	Loader2,
	MessageSquarePlus,
	RotateCcw,
	User,
	XCircle,
} from 'lucide-react'

// API & hooks
import {
	useAppointments,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useMyReviews } from '@hooks/useReviews.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getTodayDateString } from '@utils/date.js'
import { formatDate, formatPrice, formatVetName } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ReviewFormModal from '@components/reviews/ReviewFormModal.jsx'
import AppointmentDetailsModal from '@pages/client/appointments/sections/AppointmentDetailsModal.jsx'
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'

const DEFAULT_PAGE_LIMIT = 6
const PAGE_LIMIT_OPTIONS = [6, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)

const STATUS_TABS = [
	{ value: '', label: 'Усі' },
	{ value: APPOINTMENT_STATUS.PENDING, label: 'Очікують' },
	{ value: APPOINTMENT_STATUS.CONFIRMED, label: 'Підтверджені' },
	{ value: APPOINTMENT_STATUS.COMPLETED, label: 'Завершені' },
	{ value: APPOINTMENT_STATUS.CANCELLED, label: 'Скасовані' },
]

const VALID_STATUSES = new Set(Object.values(APPOINTMENT_STATUS))

const getVetId = (vet) => vet?.userId || vet?.id || ''

function AppointmentsListSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження списку записів"
			className="space-y-3"
		>
			{['ap-1', 'ap-2', 'ap-3', 'ap-4'].map((key) => (
				<Card
					key={key}
					className="h-28 animate-pulse bg-subtle/60"
				/>
			))}
		</div>
	)
}

function MyAppointmentsPage() {
	const navigate = useNavigate()
	const [searchParams, setSearchParams] = useSearchParams()
	const prefillBooking = useBookingStore((state) => state.prefillBooking)

	const rawStatus = searchParams.get('status') || ''
	const statusFilter = VALID_STATUSES.has(rawStatus) ? rawStatus : ''
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [viewingAppointment, setViewingAppointment] = useState(null)
	const [cancellingAppointment, setCancellingAppointment] = useState(null)
	const [reviewContext, setReviewContext] = useState(null)

	const {
		data: appointmentsResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = useAppointments({
		page,
		limit,
		status: statusFilter || undefined,
		sortBy: 'date',
		sortOrder: 'desc',
	})

	const { data: myReviewsResponse } = useMyReviews({ page: 1, limit: 100 })
	const reviewsByVetId = useMemo(() => {
		const map = new Map()
		for (const review of myReviewsResponse?.data?.reviews ?? []) {
			if (review?.vetId && !map.has(review.vetId)) {
				map.set(review.vetId, review)
			}
		}
		return map
	}, [myReviewsResponse])

	const updateStatusMutation = useUpdateAppointmentStatus()

	const appointments = appointmentsResponse?.data?.appointments ?? []
	const pagination = appointmentsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const updateParams = (updates) => {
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
		})
	}

	const handleConfirmCancel = async () => {
		if (!cancellingAppointment?.id) return

		try {
			const response = await updateStatusMutation.mutateAsync({
				id: cancellingAppointment.id,
				status: APPOINTMENT_STATUS.CANCELLED,
			})
			toast.success(response?.message || 'Запис скасовано')
			setCancellingAppointment(null)
		} catch (cancelError) {
			toast.error(
				getErrorMessage(cancelError, 'Не вдалося скасувати запис.')
			)
		}
	}

	const handleOpenReview = (appointment, existingReview) => {
		setReviewContext({
			vetId: getVetId(appointment.vet),
			vetName: formatVetName(appointment.vet),
			review: existingReview || null,
			defaultServiceIds: appointment.service?.id
				? [appointment.service.id]
				: [],
		})
	}

	const handleRebook = (appointment) => {
		prefillBooking({
			service: appointment.service || appointment.serviceId || null,
			vet: appointment.vet || appointment.vetId || null,
			petId: appointment.pet?.id || appointment.petId || '',
			date: getTodayDateString(),
		})
		navigate(ROUTES.CLIENT.BOOKING)
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Мої записи
					</h1>
					<p className="text-sm text-ink-muted">
						Заплановані та завершені візити до ветеринарних лікарів клініки.
					</p>
				</div>

				<Button
					type="link"
					to={ROUTES.CLIENT.BOOKING}
					leftIcon={<CalendarPlus className="h-4 w-4" />}
				>
					Новий запис
				</Button>
			</div>

			{/* Filter tabs + Page size */}
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div
					role="tablist"
					aria-label="Фільтр за статусом запису"
					className="flex flex-wrap items-center gap-2"
				>
					{STATUS_TABS.map((tab) => {
						const isActive = statusFilter === tab.value
						return (
							<button
								key={tab.value || 'all'}
								type="button"
								role="tab"
								aria-selected={isActive}
								onClick={() => updateParams({ status: tab.value, page: 1 })}
								className={cn(
									'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm',
									isActive
										? 'border-primary bg-primary text-primary-foreground shadow-xs'
										: 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
								)}
							>
								{tab.label}
							</button>
						)
					})}
				</div>

				<div className="flex items-center justify-between gap-3 sm:justify-end">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Усього:{' '}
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
					<PageSizeSelect
						value={limit}
						options={PAGE_LIMIT_OPTIONS}
						onChange={(nextLimit) =>
							updateParams({ limit: nextLimit, page: 1 })
						}
					/>
				</div>
			</div>

			{/* List */}
			{isPending ? (
				<AppointmentsListSkeleton />
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити ваші записи."
					onRetry={refetch}
				/>
			) : appointments.length === 0 ? (
				<EmptyState
					icon={CalendarClock}
					title={
						statusFilter
							? 'Записів із таким статусом немає'
							: 'У вас ще немає записів'
					}
					description={
						statusFilter
							? 'Оберіть іншу вкладку статусу або створіть новий запис на прийом.'
							: 'Запишіть улюбленця на огляд, вакцинацію або консультацію онлайн.'
					}
					action={
						statusFilter ? (
							<Button
								variant="outline"
								onClick={() => updateParams({ status: '', page: 1 })}
							>
								Показати всі
							</Button>
						) : (
							<Button
								type="link"
								to={ROUTES.CLIENT.BOOKING}
								leftIcon={<CalendarPlus className="h-4 w-4" />}
							>
								Записатися на прийом
							</Button>
						)
					}
				/>
			) : (
				<div
					className={cn(
						'space-y-3 transition-opacity',
						isPlaceholderData && isFetching && 'opacity-70'
					)}
				>
					{appointments.map((appt) => {
						const isActive =
							appt.status === APPOINTMENT_STATUS.PENDING ||
							appt.status === APPOINTMENT_STATUS.CONFIRMED
						const isCompleted = appt.status === APPOINTMENT_STATUS.COMPLETED
						const medicalRecordId = appt.medicalRecord?.id
						const canCancel = isActive && !medicalRecordId
						const existingReview = reviewsByVetId.get(getVetId(appt.vet))

						return (
							<Card
								key={appt.id}
								padding="md"
								hover
								className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
							>
								<div className="min-w-0 flex-1 space-y-2">
									<div className="flex flex-wrap items-center gap-2.5">
										<span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink tabular-nums">
											<CalendarClock
												aria-hidden="true"
												className="h-4 w-4 text-primary"
											/>
											{formatDate(appt.date)} · {appt.startTime}
										</span>
										<Badge
											variant={appt.status}
											size="sm"
										>
											{APPOINTMENT_STATUS_LABELS[appt.status] || appt.status}
										</Badge>
										{appt.pet?.name ? (
											<Badge
												variant="neutral"
												size="sm"
											>
												{appt.pet.name}
											</Badge>
										) : null}
									</div>

									<p className="text-base font-bold text-ink">
										{appt.service?.title || 'Ветеринарний прийом'}
									</p>

									<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted tabular-nums sm:text-sm">
										<span className="inline-flex items-center gap-1.5">
											<User
												aria-hidden="true"
												className="h-3.5 w-3.5 text-ink-faint"
											/>
											{formatVetName(appt.vet)}
										</span>
										{appt.service?.price !== undefined ? (
											<span className="font-semibold text-ink">
												{formatPrice(appt.service.price, 'грн')}
											</span>
										) : null}
									</div>
								</div>

								<div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-3 lg:border-t-0 lg:pt-0">
									<Button
										variant="outline"
										size="sm"
										leftIcon={<Eye className="h-4 w-4" />}
										onClick={() => setViewingAppointment(appt)}
									>
										Деталі
									</Button>

									{medicalRecordId ? (
										<Button
											type="link"
											to={`${ROUTES.CLIENT.MEDICAL_CARDS}/${encodeURIComponent(medicalRecordId)}`}
											variant="secondary"
											size="sm"
											leftIcon={<FileHeart className="h-4 w-4" />}
										>
											Медкартка
										</Button>
									) : null}

									{isCompleted ? (
										<>
											<Button
												variant="outline"
												size="sm"
												leftIcon={<RotateCcw className="h-4 w-4" />}
												onClick={() => handleRebook(appt)}
											>
												Повторити запис
											</Button>
											<Button
												variant="ghost"
												size="sm"
												leftIcon={<MessageSquarePlus className="h-4 w-4" />}
												onClick={() => handleOpenReview(appt, existingReview)}
												className="text-primary"
											>
												{existingReview ? 'Змінити відгук' : 'Відгук'}
											</Button>
										</>
									) : null}

									{canCancel ? (
										<Button
											variant="ghost"
											size="sm"
											leftIcon={<XCircle className="h-4 w-4" />}
											onClick={() => setCancellingAppointment(appt)}
											className="text-danger hover:bg-danger-soft hover:text-danger"
										>
											Скасувати
										</Button>
									) : null}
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

			<AppointmentDetailsModal
				isOpen={Boolean(viewingAppointment)}
				onClose={() => setViewingAppointment(null)}
				appointment={viewingAppointment}
				existingReview={
					viewingAppointment
						? reviewsByVetId.get(getVetId(viewingAppointment.vet))
						: null
				}
				onCancelRequest={(appt) => setCancellingAppointment(appt)}
				onReviewRequest={handleOpenReview}
				onRebookRequest={handleRebook}
			/>

			<ConfirmModal
				isOpen={Boolean(cancellingAppointment)}
				onClose={() => setCancellingAppointment(null)}
				onConfirm={handleConfirmCancel}
				title="Скасувати запис?"
				description={`Ви впевнені, що хочете скасувати запис на ${formatDate(cancellingAppointment?.date)} о ${cancellingAppointment?.startTime || ''}?`}
				confirmText="Скасувати запис"
				cancelText="Залишити"
				danger
				loading={updateStatusMutation.isPending}
			/>

			<ReviewFormModal
				isOpen={Boolean(reviewContext)}
				onClose={() => setReviewContext(null)}
				vetId={reviewContext?.vetId}
				vetName={reviewContext?.vetName}
				review={reviewContext?.review}
				defaultServiceIds={reviewContext?.defaultServiceIds}
			/>
		</div>
	)
}

export default MyAppointmentsPage