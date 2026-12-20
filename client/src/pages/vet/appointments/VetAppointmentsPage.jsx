// External libraries
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	CalendarCheck,
	CalendarClock,
	Loader2,
	RefreshCw,
	RotateCcw,
	Search,
	X,
} from 'lucide-react'

// API & hooks
import {
	useAppointments,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useDebounce } from '@hooks/useDebounce.js'

// Constants, config & utils
import { env } from '@config/env.js'
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
	DESTRUCTIVE_APPOINTMENT_STATUSES,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import VetAppointmentCard from '@components/vet/VetAppointmentCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'

const DEFAULT_PAGE_LIMIT = 12
const PAGE_LIMIT_OPTIONS = [6, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)
const VALID_STATUSES = new Set(Object.values(APPOINTMENT_STATUS))

const STATUS_TABS = [
	{ value: '', label: 'Усі' },
	{ value: APPOINTMENT_STATUS.PENDING, label: 'Очікують' },
	{ value: APPOINTMENT_STATUS.CONFIRMED, label: 'Підтверджені' },
	{ value: APPOINTMENT_STATUS.COMPLETED, label: 'Завершені' },
	{ value: APPOINTMENT_STATUS.CANCELLED, label: 'Скасовані' },
]

const getTodayDateString = () => {
	try {
		return new Intl.DateTimeFormat('en-CA', {
			timeZone: env.clinicTimezone,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		}).format(new Date())
	} catch {
		return new Date().toISOString().slice(0, 10)
	}
}

function VetAppointmentsPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const todayStr = useMemo(() => getTodayDateString(), [])

	const dateFilter = searchParams.get('date') || ''
	const rawStatus = searchParams.get('status') || ''
	const statusFilter = VALID_STATUSES.has(rawStatus) ? rawStatus : ''
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState('')
	const debouncedSearch = useDebounce(searchInput, 250)

	const [pendingTransition, setPendingTransition] = useState(null)
	const [updatingId, setUpdatingId] = useState('')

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
		date: dateFilter || undefined,
		status: statusFilter || undefined,
		sortBy: 'date',
		sortOrder: dateFilter ? 'asc' : 'desc',
	})

	const updateStatusMutation = useUpdateAppointmentStatus()

	const rawAppointments = useMemo(
		() => appointmentsResponse?.data?.appointments ?? [],
		[appointmentsResponse]
	)
	const pagination = appointmentsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const normalizedSearch = debouncedSearch.trim().toLowerCase()
	const filteredAppointments = useMemo(() => {
		if (!normalizedSearch) return rawAppointments
		return rawAppointments.filter((appt) => {
			const petName = String(appt.pet?.name || '').toLowerCase()
			const speciesName = String(appt.pet?.species?.name || '').toLowerCase()
			const owner = appt.pet?.owner
			const ownerName = [owner?.firstName, owner?.lastName, owner?.email]
				.filter(Boolean)
				.join(' ')
				.toLowerCase()
			const serviceTitle = String(appt.service?.title || '').toLowerCase()
			return (
				petName.includes(normalizedSearch) ||
				speciesName.includes(normalizedSearch) ||
				ownerName.includes(normalizedSearch) ||
				serviceTitle.includes(normalizedSearch)
			)
		})
	}, [rawAppointments, normalizedSearch])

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

	const hasActiveFilters = Boolean(dateFilter || statusFilter || searchInput)

	const handleResetFilters = () => {
		setSearchInput('')
		setSearchParams({ page: '1', limit: String(limit) })
	}

	const executeStatusUpdate = async (appointment, nextStatus) => {
		setUpdatingId(appointment.id)
		try {
			const response = await updateStatusMutation.mutateAsync({
				id: appointment.id,
				status: nextStatus,
			})
			toast.success(
				response?.message ||
					`Статус змінено: ${APPOINTMENT_STATUS_LABELS[nextStatus] || nextStatus}`
			)
			setPendingTransition(null)
		} catch (mutationError) {
			toast.error(
				getErrorMessage(mutationError, 'Не вдалося оновити статус прийому.')
			)
		} finally {
			setUpdatingId('')
		}
	}

	const handleStatusChange = (appointment, nextStatus) => {
		if (DESTRUCTIVE_APPOINTMENT_STATUSES.has(nextStatus)) {
			setPendingTransition({ appointment, nextStatus })
			return
		}
		executeStatusUpdate(appointment, nextStatus)
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Прийоми
					</h1>
					<p className="text-sm text-ink-muted">
						Керуйте статусами записів та переглядайте скарги власників і категорії послуг.
					</p>
				</div>

				<Button
					type="link"
					to={ROUTES.VET.SCHEDULE}
					variant="outline"
					size="sm"
					leftIcon={<CalendarClock className="h-4 w-4" />}
				>
					Тижневий розклад
				</Button>
			</div>

			{/* Filters */}
			<Card
				padding="md"
				className="space-y-4"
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
							placeholder="Пошук за твариною, клієнтом або послугою..."
							aria-label="Пошук записів"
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

					<div className="md:col-span-3">
						<Input
							type="date"
							aria-label="Фільтр за датою"
							value={dateFilter}
							onChange={(event) =>
								updateParams({ date: event.target.value, page: 1 })
							}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-2 md:col-span-4 md:justify-end">
						<Button
							size="sm"
							variant={dateFilter === todayStr ? 'primary' : 'outline'}
							onClick={() => updateParams({ date: todayStr, page: 1 })}
						>
							Сьогодні
						</Button>
						<Button
							size="sm"
							variant={!dateFilter ? 'secondary' : 'outline'}
							onClick={() => updateParams({ date: '', page: 1 })}
						>
							Усі дати
						</Button>
					</div>
				</div>

				{/* Status tabs */}
				<div
					role="tablist"
					aria-label="Фільтр за статусом прийому"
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

				{/* Results bar */}
				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
					<div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Усього за фільтром:{' '}
							<strong className="font-semibold text-ink">
								{pagination.total}
							</strong>
						</span>
						{normalizedSearch ? (
							<span className="text-ink-faint">
								· показано на поточній сторінці: {filteredAppointments.length}
							</span>
						) : null}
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
							options={PAGE_LIMIT_OPTIONS}
							onChange={(nextLimit) =>
								updateParams({ limit: nextLimit, page: 1 })
							}
						/>
					</div>
				</div>
			</Card>

			{/* Appointments list */}
			{isPending ? (
				<div className="space-y-3">
					{['va-1', 'va-2', 'va-3', 'va-4'].map((key) => (
						<Card
							key={key}
							className="h-32 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список прийомів.')}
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
			) : filteredAppointments.length === 0 ? (
				<EmptyState
					icon={CalendarCheck}
					title={
						hasActiveFilters
							? 'За обраними фільтрами прийомів не знайдено'
							: 'Записів поки немає'
					}
					description={
						normalizedSearch
							? 'Пошук працює по записах на поточній сторінці. Спробуйте очистити пошук або змінити дату.'
							: 'Спробуйте обрати іншу дату або скинути фільтри.'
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
					{filteredAppointments.map((appointment) => (
						<VetAppointmentCard
							key={appointment.id}
							appointment={appointment}
							showDate={!dateFilter}
							updatingId={updatingId}
							onStatusChange={handleStatusChange}
						/>
					))}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={(nextPage) => updateParams({ page: nextPage })}
				disabled={isFetching}
			/>

			<ConfirmModal
				isOpen={Boolean(pendingTransition)}
				onClose={() => setPendingTransition(null)}
				onConfirm={() => {
					if (pendingTransition) {
						executeStatusUpdate(
							pendingTransition.appointment,
							pendingTransition.nextStatus
						)
					}
				}}
				title="Скасувати прийом?"
				description={`Ви впевнені, що хочете скасувати прийом для «${pendingTransition?.appointment?.pet?.name || ''}» на ${pendingTransition?.appointment?.startTime || ''}? 15-хвилинний слот буде звільнено.`}
				confirmText="Скасувати прийом"
				cancelText="Повернутися"
				danger
				loading={Boolean(updatingId)}
			/>
		</div>
	)
}

export default VetAppointmentsPage