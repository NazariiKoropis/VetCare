// External libraries
import { useMemo } from 'react'
import { CalendarDays, Clock, RefreshCw } from 'lucide-react'

// API & hooks
import { useAvailableSlots } from '@hooks/useAppointments.js'
import { useVetSchedules } from '@hooks/useSchedules.js'

// Constants, config & utils
import { env } from '@config/env.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'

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

const formatShortDay = (dateStr) => {
	const [y, m, d] = dateStr.split('-').map(Number)
	const date = new Date(Date.UTC(y, m - 1, d))
	return {
		weekday: new Intl.DateTimeFormat('uk-UA', {
			weekday: 'short',
			timeZone: 'UTC',
		}).format(date),
		dayMonth: new Intl.DateTimeFormat('uk-UA', {
			day: '2-digit',
			month: '2-digit',
			timeZone: 'UTC',
		}).format(date),
	}
}

function DateSlotStep({
	vetId,
	serviceId,
	selectedDate,
	selectedSlot,
	onDateChange,
	onSlotSelect,
}) {
	const todayStr = useMemo(() => getTodayDateString(), [])
	const quickDates = useMemo(
		() => Array.from({ length: 7 }, (_, i) => addDays(todayStr, i)),
		[todayStr]
	)
	const rangeEnd = addDays(todayStr, 30)

	const { data: schedulesResponse } = useVetSchedules(
		vetId,
		{ from: todayStr, to: rangeEnd, limit: 31 },
		{ enabled: Boolean(vetId) }
	)

	const shiftDates = useMemo(() => {
		const list = schedulesResponse?.data?.schedules ?? []
		return new Set(
			list.map((s) => (typeof s.date === 'string' ? s.date.slice(0, 10) : ''))
		)
	}, [schedulesResponse])

	const {
		data: slotsResponse,
		isPending,
		isFetching,
		isError,
		error,
		refetch,
	} = useAvailableSlots(
		{ vetId, serviceId, date: selectedDate },
		{ enabled: Boolean(vetId && serviceId && selectedDate) }
	)

	const slots = slotsResponse?.data?.slots ?? []

	return (
		<div className="space-y-6">
			<div className="space-y-1">
				<h2 className="text-xl font-bold tracking-tight text-ink">
					3. Оберіть дату та вільний час
				</h2>
				<p className="text-sm text-ink-muted">
					Запис доступний з кроком 15 хвилин у межах робочих змін лікаря.
				</p>
			</div>

			{/* Date picker + quick 7-day pills */}
			<div className="space-y-4">
				<div className="max-w-xs">
					<Input
						label="Дата візиту"
						type="date"
						min={todayStr}
						value={selectedDate}
						onChange={(event) => onDateChange(event.target.value)}
					/>
				</div>

				<div className="space-y-2">
					<p className="text-xs font-medium text-ink-muted">
						Найближчі дні (зеленою крапкою позначені дні зі зміною лікаря)
					</p>
					<div className="flex gap-2 overflow-x-auto pb-1">
						{quickDates.map((dateStr) => {
							const { weekday, dayMonth } = formatShortDay(dateStr)
							const isSelected = selectedDate === dateStr
							const hasShift = shiftDates.has(dateStr)

							return (
								<button
									key={dateStr}
									type="button"
									onClick={() => onDateChange(dateStr)}
									className={cn(
										'relative flex min-w-18 shrink-0 cursor-pointer flex-col items-center rounded-xl border px-3 py-2 text-center transition tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
										isSelected
											? 'border-primary bg-primary text-primary-foreground shadow-xs'
											: 'border-border-subtle bg-surface text-ink hover:border-border-strong hover:bg-subtle'
									)}
								>
									<span
										className={cn(
											'text-[11px] font-medium uppercase',
											isSelected ? 'text-primary-foreground/80' : 'text-ink-faint'
										)}
									>
										{weekday}
									</span>
									<span className="mt-0.5 text-sm font-bold">{dayMonth}</span>
									{hasShift ? (
										<span
											aria-label="Є робоча зміна"
											className={cn(
												'mt-1 h-1.5 w-1.5 rounded-full',
												isSelected ? 'bg-primary-foreground' : 'bg-primary'
											)}
										/>
									) : (
										<span className="mt-1 h-1.5 w-1.5 rounded-full bg-transparent" />
									)}
								</button>
							)
						})}
					</div>
				</div>
			</div>

			{/* Slots grid */}
			<div className="space-y-3">
				<div className="flex items-center justify-between gap-2">
					<h3 className="flex items-center gap-2 text-sm font-bold text-ink">
						<Clock
							aria-hidden="true"
							className="h-4 w-4 text-primary"
						/>
						Доступні слоти
					</h3>
					{selectedDate ? (
						<Button
							variant="ghost"
							size="sm"
							loading={isFetching}
							leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
							onClick={() => refetch()}
						>
							Оновити
						</Button>
					) : null}
				</div>

				{!selectedDate ? (
					<EmptyState
						icon={CalendarDays}
						title="Оберіть дату"
						description="Вкажіть бажаний день візиту вище, щоб побачити доступні години."
					/>
				) : isPending ? (
					<div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
						{Array.from({ length: 12 }, (_, idx) => (
							<div
								key={`slot-skel-${idx}`}
								className="h-11 animate-pulse rounded-xl bg-subtle"
							/>
						))}
					</div>
				) : isError ? (
					<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
						<p className="text-sm text-ink-muted">
							{getErrorMessage(error, 'Не вдалося завантажити вільні слоти.')}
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
				) : slots.length === 0 ? (
					<EmptyState
						icon={Clock}
						title="На цю дату вільних слотів немає"
						description="Лікар може не працювати цього дня або всі години вже зайняті. Оберіть іншу дату."
					/>
				) : (
					<div
						role="radiogroup"
						aria-label="Доступні часові слоти"
						className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6"
					>
						{slots.map((slot) => {
							const isSelected = selectedSlot?.startTime === slot.startTime

							return (
								<button
									key={slot.startTime}
									type="button"
									role="radio"
									aria-checked={isSelected}
									onClick={() => onSlotSelect(slot)}
									className={cn(
										'flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold transition tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
										isSelected
											? 'border-primary bg-primary text-primary-foreground shadow-xs'
											: 'border-border-subtle bg-surface text-ink hover:border-primary/60 hover:bg-primary-soft/50'
									)}
								>
									{slot.startTime}
								</button>
							)
						})}
					</div>
				)}
			</div>
		</div>
	)
}

export default DateSlotStep