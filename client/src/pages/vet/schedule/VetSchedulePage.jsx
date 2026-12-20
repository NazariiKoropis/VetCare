// External libraries
import { useMemo, useState } from 'react'
import {
	ArrowRight,
	CalendarClock,
	ChevronLeft,
	ChevronRight,
	Clock,
	Coffee,
	RefreshCw,
} from 'lucide-react'

// API & hooks
import { useAppointments } from '@hooks/useAppointments.js'
import { useVetSchedules } from '@hooks/useSchedules.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { env } from '@config/env.js'
import { APPOINTMENT_STATUS } from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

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

const addDays = (dateStr, offset) => {
	const [y, m, d] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(y, m - 1, d + offset))
	return date.toISOString().slice(0, 10)
}

const getMondayOfWeek = (dateStr) => {
	const [y, m, d] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(y, m - 1, d))
	const day = date.getUTCDay()
	const diff = day === 0 ? -6 : 1 - day
	date.setUTCDate(date.getUTCDate() + diff)
	return date.toISOString().slice(0, 10)
}

const formatWeekdayLabel = (dateStr) => {
	const [y, m, d] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(y, m - 1, d))
	return new Intl.DateTimeFormat('uk-UA', {
		weekday: 'long',
		timeZone: 'UTC',
	}).format(date)
}

function VetSchedulePage() {
	const user = useAuthStore((state) => state.user)
	const vetId = user?.id || ''

	const todayStr = useMemo(() => getTodayDateString(), [])
	const [weekStart, setWeekStart] = useState(() => getMondayOfWeek(todayStr))
	const weekEnd = useMemo(() => addDays(weekStart, 6), [weekStart])
	const weekDates = useMemo(
		() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
		[weekStart]
	)

	const {
		data: schedulesResponse,
		isPending: isSchedulesPending,
		isError: isSchedulesError,
		error: schedulesError,
		refetch: refetchSchedules,
	} = useVetSchedules(
		vetId,
		{ from: weekStart, to: weekEnd, limit: 14, sortBy: 'date', sortOrder: 'asc' },
		{ enabled: Boolean(vetId) }
	)

	const {
		data: appointmentsResponse,
		isFetching: isAppointmentsFetching,
	} = useAppointments({
		from: weekStart,
		to: weekEnd,
		page: 1,
		limit: 100,
	})

	const shiftsByDate = useMemo(() => {
		const map = new Map()
		for (const shift of schedulesResponse?.data?.schedules ?? []) {
			const key = typeof shift.date === 'string' ? shift.date.slice(0, 10) : ''
			if (key) map.set(key, shift)
		}
		return map
	}, [schedulesResponse])

	const visitCountsByDate = useMemo(() => {
		const map = new Map()
		for (const appt of appointmentsResponse?.data?.appointments ?? []) {
			if (appt.status === APPOINTMENT_STATUS.CANCELLED) continue
			const key = typeof appt.date === 'string' ? appt.date.slice(0, 10) : ''
			if (!key) continue
			map.set(key, (map.get(key) || 0) + 1)
		}
		return map
	}, [appointmentsResponse])

	const isCurrentWeek = weekStart === getMondayOfWeek(todayStr)

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Мій розклад
					</h1>
					<p className="text-sm text-ink-muted">
						Робочі зміни на тиждень, перерви та кількість запланованих прийомів.
					</p>
				</div>

				<Button
					type="link"
					to={ROUTES.VET.APPOINTMENTS}
					size="sm"
					rightIcon={<ArrowRight className="h-4 w-4" />}
				>
					Список прийомів
				</Button>
			</div>

			{/* Week navigation toolbar */}
			<Card
				padding="md"
				className="flex flex-wrap items-center justify-between gap-3"
			>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						leftIcon={<ChevronLeft className="h-4 w-4" />}
						onClick={() => setWeekStart((prev) => addDays(prev, -7))}
					>
						Попередній
					</Button>
					<Button
						variant="outline"
						size="sm"
						disabled={isCurrentWeek}
						onClick={() => setWeekStart(getMondayOfWeek(todayStr))}
					>
						Поточний тиждень
					</Button>
					<Button
						variant="outline"
						size="sm"
						rightIcon={<ChevronRight className="h-4 w-4" />}
						onClick={() => setWeekStart((prev) => addDays(prev, 7))}
					>
						Наступний
					</Button>
				</div>

				<div className="inline-flex items-center gap-2 text-sm font-bold text-ink tabular-nums">
					<CalendarClock
						aria-hidden="true"
						className="h-4 w-4 text-primary"
					/>
					<span>
						{formatDate(weekStart)} – {formatDate(weekEnd)}
					</span>
				</div>
			</Card>

			{/* Shifts grid */}
			{isSchedulesPending ? (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{weekDates.map((dateStr) => (
						<Card
							key={dateStr}
							className="h-44 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isSchedulesError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(schedulesError, 'Не вдалося завантажити розклад змін.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetchSchedules()}
					>
						Повторити
					</Button>
				</Card>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{weekDates.map((dateStr) => {
						const shift = shiftsByDate.get(dateStr)
						const visitsCount = visitCountsByDate.get(dateStr) || 0
						const isToday = dateStr === todayStr
						const weekday = formatWeekdayLabel(dateStr)

						return (
							<Card
								key={dateStr}
								padding="md"
								className={cn(
									'flex h-full flex-col justify-between gap-4 transition-colors',
									isToday && 'border-primary/60 bg-primary-soft/25',
									!shift && !isToday && 'bg-subtle/40 opacity-90'
								)}
							>
								<div className="space-y-3">
									<div className="flex items-start justify-between gap-2">
										<div>
											<p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
												{weekday}
											</p>
											<p className="text-lg font-bold text-ink tabular-nums">
												{formatDate(dateStr)}
											</p>
										</div>

										{isToday ? (
											<Badge
												variant="primary"
												size="sm"
											>
												Сьогодні
											</Badge>
										) : (
											<Badge
												variant={shift ? 'CONFIRMED' : 'neutral'}
												size="sm"
											>
												{shift ? 'Зміна' : 'Вихідний'}
											</Badge>
										)}
									</div>

									{shift ? (
										<div className="space-y-1.5 text-sm tabular-nums">
											<p className="inline-flex items-center gap-1.5 font-bold text-ink">
												<Clock
													aria-hidden="true"
													className="h-4 w-4 text-primary"
												/>
												{shift.startTime} – {shift.endTime}
											</p>
											{shift.breakStart && shift.breakEnd ? (
												<p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
													<Coffee
														aria-hidden="true"
														className="h-3.5 w-3.5 text-ink-faint"
													/>
													Перерва: {shift.breakStart} – {shift.breakEnd}
												</p>
											) : null}
										</div>
									) : (
										<p className="text-sm text-ink-muted">
											Зміна не запланована
										</p>
									)}
								</div>

								<div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
									<span className="text-xs font-medium text-ink-muted tabular-nums">
										{isAppointmentsFetching ? (
											'...'
										) : (
											<>
												Візитів:{' '}
												<strong className="font-bold text-ink">
													{visitsCount}
												</strong>
											</>
										)}
									</span>

									<Button
										type="link"
										to={`${ROUTES.VET.APPOINTMENTS}?date=${dateStr}`}
										variant="ghost"
										size="sm"
										className="text-primary"
									>
										Прийоми
									</Button>
								</div>
							</Card>
						)
					})}
				</div>
			)}
		</div>
	)
}

export default VetSchedulePage