// External libraries
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	CalendarCheck,
	CalendarPlus,
	CheckCircle2,
	Clock,
	Loader2,
	PawPrint,
	RotateCcw,
	Search,
	Stethoscope,
	User,
	X,
	XCircle,
} from 'lucide-react'

// API & hooks
import {
	useAppointments,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useDebounce } from '@hooks/useDebounce.js'
import { usePet, usePets } from '@hooks/usePets.js'
import { useVet, useVets } from '@hooks/useVets.js'

// Constants, config & utils
import {
	ALLOWED_VET_STATUS_TRANSITIONS,
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
	DESTRUCTIVE_APPOINTMENT_STATUSES,
} from '@constants/appointments.js'
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import {
	formatDate,
	formatDuration,
	formatFullName,
	formatPrice,
	formatVetName,
} from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ManualBookingModal from '@pages/admin/appointments/sections/ManualBookingModal.jsx'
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

function AdminAppointmentsPage() {
	const [searchParams, setSearchParams] = useSearchParams()

	const urlSearch = searchParams.get('search') || ''
	const dateFilter = searchParams.get('date') || ''
	const vetFilter = searchParams.get('vetId') || ''
	const petFilter = searchParams.get('petId') || ''
	const rawStatus = searchParams.get('status') || ''
	const statusFilter = VALID_STATUSES.has(rawStatus) ? rawStatus : ''
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState(urlSearch)
	const debouncedSearch = useDebounce(searchInput, 280)

	const [vetLookupQuery, setVetLookupQuery] = useState('')
	const [petLookupQuery, setPetLookupQuery] = useState('')

	const [isCreateOpen, setIsCreateOpen] = useState(false)
	const [pendingTransition, setPendingTransition] = useState(null)
	const [updatingId, setUpdatingId] = useState('')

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

	const { data: vetsResponse, isFetching: isVetsFetching } = useVets({
		page: 1,
		limit: 50,
		search: vetLookupQuery || undefined,
	})
	const { data: selectedVetResponse } = useVet(vetFilter, {
		enabled: Boolean(vetFilter),
	})

	const { data: petsResponse, isFetching: isPetsFetching } = usePets({
		page: 1,
		limit: 50,
		search: petLookupQuery || undefined,
	})
	const { data: selectedPetResponse } = usePet(petFilter, {
		enabled: Boolean(petFilter),
	})

	const vetOptions = (vetsResponse?.data?.vets ?? []).map((vet) => ({
		value: vet.userId || vet.id,
		label: formatVetName(vet),
		subtitle: vet.specialization,
	}))
	const petOptions = (petsResponse?.data?.pets ?? []).map((pet) => ({
		value: pet.id,
		label: pet.name,
		subtitle: `${pet.species?.name || 'Тварина'} · ${formatFullName(pet.owner)}`,
	}))

	const selectedVetFallback = selectedVetResponse?.data?.vet
		? formatVetName(selectedVetResponse.data.vet)
		: ''
	const selectedPetFallback = selectedPetResponse?.data?.pet?.name || ''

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
		search: urlSearch || undefined,
		date: dateFilter || undefined,
		vetId: vetFilter || undefined,
		petId: petFilter || undefined,
		status: statusFilter || undefined,
		sortBy: 'date',
		sortOrder: 'desc',
	})

	const updateStatusMutation = useUpdateAppointmentStatus()

	const appointments = appointmentsResponse?.data?.appointments ?? []
	const pagination = appointmentsResponse?.data?.pagination ?? {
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
		dateFilter || vetFilter || petFilter || statusFilter || urlSearch || searchInput
	)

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
				getErrorMessage(mutationError, 'Не вдалося оновити статус запису.')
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
						Усі записи
					</h1>
					<p className="text-sm text-ink-muted">
						Журнал бронювань клініки, ручне створення запису та керування статусами.
					</p>
				</div>

				<Button
					leftIcon={<CalendarPlus className="h-4 w-4" />}
					onClick={() => setIsCreateOpen(true)}
				>
					Створити запис
				</Button>
			</div>

			{/* Filters */}
			<Card
				padding="md"
				className="space-y-4"
			>
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
					<div className="relative">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							placeholder="Пошук за твариною, клієнтом, лікарем..."
							aria-label="Пошук записів"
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

					<Input
						type="date"
						aria-label="Фільтр за датою"
						value={dateFilter}
						onChange={(event) =>
							updateParams({ date: event.target.value, page: 1 })
						}
					/>

					<SearchableSelect
						ariaLabel="Фільтр за лікарем"
						icon={Stethoscope}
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

					<SearchableSelect
						ariaLabel="Фільтр за твариною"
						icon={PawPrint}
						isFetching={isPetsFetching}
						onSearchChange={setPetLookupQuery}
						selectedLabelFallback={selectedPetFallback}
						emptyOptionLabel="Усі тварини"
						placeholder="Усі тварини"
						allowClear
						searchPlaceholder="Пошук за кличкою або власником..."
						options={petOptions}
						value={petFilter}
						onChange={(nextPetId) => updateParams({ petId: nextPetId, page: 1 })}
					/>
				</div>

				<div
					role="tablist"
					aria-label="Фільтр за статусом"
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

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Усього записів:{' '}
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
					{['aa-1', 'aa-2', 'aa-3', 'aa-4'].map((key) => (
						<Card
							key={key}
							className="h-28 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити записи."
					onRetry={refetch}
				/>
			) : appointments.length === 0 ? (
				<EmptyState
					icon={CalendarCheck}
					title="Записів не знайдено"
					description="Спробуйте змінити фільтри або створіть новий запис вручну."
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
					{appointments.map((appt) => {
						const hasMedicalRecord = Boolean(appt.medicalRecord?.id)
						const transitions = (
							ALLOWED_VET_STATUS_TRANSITIONS[appt.status] || []
						).filter(
							(s) => !hasMedicalRecord || s === APPOINTMENT_STATUS.COMPLETED
						)
						const category = appt.service?.category
						const categoryStyle =
							typeof category === 'object'
								? getHexBadgeStyle(category?.color)
								: undefined
						const isUpdating = updatingId === appt.id

						return (
							<Card
								key={appt.id}
								padding="md"
								hover
								className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
							>
								<div className="min-w-0 flex-1 space-y-2">
									<div className="flex flex-wrap items-center gap-2">
										<span className="text-sm font-bold text-ink tabular-nums">
											{formatDate(appt.date)}
										</span>
										<span className="inline-flex items-center gap-1 rounded-lg bg-primary-soft/70 px-2 py-0.5 text-xs font-bold text-primary tabular-nums">
											<Clock
												aria-hidden="true"
												className="h-3.5 w-3.5"
											/>
											{appt.startTime}
											{appt.endTime ? ` – ${appt.endTime}` : ''}
										</span>
										<Badge
											variant={appt.status}
											size="sm"
										>
											{APPOINTMENT_STATUS_LABELS[appt.status] || appt.status}
										</Badge>
										{typeof category === 'object' && category?.name ? (
											<span
												style={categoryStyle}
												className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium"
											>
												{category.name}
											</span>
										) : null}
									</div>

									<p className="text-base font-bold text-ink">
										{appt.service?.title || 'Ветеринарний прийом'}
										<span className="ml-2 text-xs font-medium text-ink-muted tabular-nums">
											{formatDuration(appt.service?.durationMinutes)} ·{' '}
											{formatPrice(appt.service?.price, 'грн')}
										</span>
									</p>

									<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
										<span className="inline-flex items-center gap-1.5">
											<User
												aria-hidden="true"
												className="h-3.5 w-3.5 text-ink-faint"
											/>
											Лікар: <strong className="text-ink">{formatVetName(appt.vet)}</strong>
										</span>
										<span>
											Тварина:{' '}
											<strong className="text-ink">
												{appt.pet?.name || '—'}
											</strong>{' '}
											({formatFullName(appt.pet?.owner)})
										</span>
									</div>
								</div>

								{transitions.length > 0 ? (
									<div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-3 lg:border-t-0 lg:pt-0">
										{transitions.includes(APPOINTMENT_STATUS.CONFIRMED) ? (
											<Button
												size="sm"
												variant="secondary"
												loading={isUpdating}
												disabled={Boolean(updatingId) && !isUpdating}
												leftIcon={<CheckCircle2 className="h-4 w-4" />}
												onClick={() =>
													handleStatusChange(appt, APPOINTMENT_STATUS.CONFIRMED)
												}
											>
												Підтвердити
											</Button>
										) : null}

										{transitions.includes(APPOINTMENT_STATUS.COMPLETED) ? (
											<Button
												size="sm"
												variant="primary"
												loading={isUpdating}
												disabled={Boolean(updatingId) && !isUpdating}
												leftIcon={<CheckCircle2 className="h-4 w-4" />}
												onClick={() =>
													handleStatusChange(appt, APPOINTMENT_STATUS.COMPLETED)
												}
											>
												Завершити
											</Button>
										) : null}

										{transitions.includes(APPOINTMENT_STATUS.CANCELLED) ? (
											<Button
												size="sm"
												variant="ghost"
												disabled={Boolean(updatingId)}
												leftIcon={<XCircle className="h-4 w-4" />}
												onClick={() =>
													handleStatusChange(appt, APPOINTMENT_STATUS.CANCELLED)
												}
												className="text-danger hover:bg-danger-soft hover:text-danger"
											>
												Скасувати
											</Button>
										) : null}
									</div>
								) : null}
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

			<ManualBookingModal
				isOpen={isCreateOpen}
				onClose={() => setIsCreateOpen(false)}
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
				title="Скасувати запис?"
				description={`Ви впевнені, що хочете скасувати запис для «${pendingTransition?.appointment?.pet?.name || ''}»? 15-хвилинний слот буде звільнено.`}
				confirmText="Скасувати запис"
				cancelText="Повернутися"
				danger
				loading={Boolean(updatingId)}
			/>
		</div>
	)
}

export default AdminAppointmentsPage
