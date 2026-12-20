// External libraries
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
	ArrowRight,
	CalendarCheck,
	CalendarClock,
	CheckCircle2,
	Clock,
	RefreshCw,
} from 'lucide-react'

// API & hooks
import {
	useAppointments,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useVetSchedules } from '@hooks/useSchedules.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { env } from '@config/env.js'
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
	DESTRUCTIVE_APPOINTMENT_STATUSES,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import VetAppointmentCard from '@components/vet/VetAppointmentCard.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'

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

function VetDashboardPage() {
	const user = useAuthStore((state) => state.user)
	const vetId = user?.id || ''
	const todayStr = useMemo(() => getTodayDateString(), [])

	const [pendingTransition, setPendingTransition] = useState(null)
	const [updatingId, setUpdatingId] = useState('')

	const { data: schedulesResponse } = useVetSchedules(
		vetId,
		{ from: todayStr, to: todayStr, limit: 1 },
		{ enabled: Boolean(vetId) }
	)

	const {
		data: appointmentsResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useAppointments({
		date: todayStr,
		page: 1,
		limit: 50,
		sortBy: 'date',
		sortOrder: 'asc',
	})

	const updateStatusMutation = useUpdateAppointmentStatus()

	const todayShift = schedulesResponse?.data?.schedules?.[0] || null
	const todayAppointments = useMemo(
		() => appointmentsResponse?.data?.appointments ?? [],
		[appointmentsResponse]
	)

	const stats = useMemo(() => {
		const result = { total: todayAppointments.length, pending: 0, confirmed: 0, completed: 0 }
		for (const appt of todayAppointments) {
			if (appt.status === APPOINTMENT_STATUS.PENDING) result.pending += 1
			else if (appt.status === APPOINTMENT_STATUS.CONFIRMED) result.confirmed += 1
			else if (appt.status === APPOINTMENT_STATUS.COMPLETED) result.completed += 1
		}
		return result
	}, [todayAppointments])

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
						Робоча панель лікаря
					</h1>
					<p className="text-sm text-ink-muted tabular-nums">
						Сьогодні: {formatDate(todayStr)}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="link"
						to={ROUTES.VET.SCHEDULE}
						variant="outline"
						size="sm"
						leftIcon={<CalendarClock className="h-4 w-4" />}
					>
						Тижневий розклад
					</Button>
					<Button
						type="link"
						to={`${ROUTES.VET.APPOINTMENTS}?date=${todayStr}`}
						size="sm"
						rightIcon={<ArrowRight className="h-4 w-4" />}
					>
						Усі прийоми
					</Button>
				</div>
			</div>

			{/* Today's shift banner */}
			<Card
				padding="md"
				className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
			>
				<div className="flex items-center gap-3">
					<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
						<Clock
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div>
						<p className="text-xs font-medium text-ink-faint">
							Сьогоднішня зміна
						</p>
						{todayShift ? (
							<p className="text-base font-bold text-ink tabular-nums">
								{todayShift.startTime} – {todayShift.endTime}
								{todayShift.breakStart && todayShift.breakEnd ? (
									<span className="ml-2 text-xs font-normal text-ink-muted">
										(перерва {todayShift.breakStart}–{todayShift.breakEnd})
									</span>
								) : null}
							</p>
						) : (
							<p className="text-sm font-semibold text-ink-muted">
								Сьогодні вихідний день (зміна не запланована)
							</p>
						)}
					</div>
				</div>

				<Badge
					variant={todayShift ? 'primary' : 'neutral'}
					size="md"
				>
					{todayShift ? 'Робочий день' : 'Вихідний'}
				</Badge>
			</Card>

			{/* Stats row */}
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Всього сьогодні</p>
					<p className="text-2xl font-bold text-ink tabular-nums">
						{stats.total}
					</p>
				</Card>
				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Очікують</p>
					<p className="text-2xl font-bold text-accent tabular-nums">
						{stats.pending}
					</p>
				</Card>
				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Підтверджено</p>
					<p className="text-2xl font-bold text-primary tabular-nums">
						{stats.confirmed}
					</p>
				</Card>
				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Завершено</p>
					<p className="inline-flex items-center gap-1.5 text-2xl font-bold text-ink tabular-nums">
						<CheckCircle2
							aria-hidden="true"
							className="h-5 w-5 text-primary"
						/>
						{stats.completed}
					</p>
				</Card>
			</div>

			{/* Today's appointments */}
			<section
				aria-labelledby="vet-today-heading"
				className="space-y-4"
			>
				<div className="flex items-center justify-between gap-2">
					<h2
						id="vet-today-heading"
						className="text-xl font-bold tracking-tight text-ink"
					>
						Прийоми на сьогодні
					</h2>
					<Button
						type="link"
						to={ROUTES.VET.APPOINTMENTS}
						variant="ghost"
						size="sm"
						className="text-primary"
					>
						Повний список
					</Button>
				</div>

				{isPending ? (
					<div className="space-y-3">
						{['vd-1', 'vd-2', 'vd-3'].map((key) => (
							<Card
								key={key}
								className="h-32 animate-pulse bg-subtle/60"
							/>
						))}
					</div>
				) : isError ? (
					<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
						<p className="text-sm text-ink-muted">
							{getErrorMessage(error, 'Не вдалося завантажити прийоми на сьогодні.')}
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
				) : todayAppointments.length === 0 ? (
					<EmptyState
						icon={CalendarCheck}
						title="На сьогодні записів немає"
						description="Коли клієнти запишуться на прийом, візити одразу зʼявляться тут."
						action={
							<Button
								type="link"
								to={ROUTES.VET.SCHEDULE}
								variant="outline"
							>
								Переглянути розклад на тиждень
							</Button>
						}
					/>
				) : (
					<div className="space-y-3">
						{todayAppointments.map((appointment) => (
							<VetAppointmentCard
								key={appointment.id}
								appointment={appointment}
								showDate={false}
								updatingId={updatingId}
								onStatusChange={handleStatusChange}
							/>
						))}
					</div>
				)}
			</section>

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

export default VetDashboardPage