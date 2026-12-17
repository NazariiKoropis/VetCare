// External libraries
import { useState } from 'react'
import { CalendarCheck, CalendarClock } from 'lucide-react'

// Constants, config & utils
import { formatDate } from '@utils/formatters.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const DEFAULT_VISIBLE_SHIFTS = 7

const toDateOnlyString = (dateValue) => {
	if (!dateValue) return ''
	if (typeof dateValue === 'string') return dateValue.slice(0, 10)
	if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
		return dateValue.toISOString().slice(0, 10)
	}
	return ''
}

function VetSchedulesSidebar({
	schedules,
	isStaffUser,
	buildBookingUrl,
	onBookDate,
}) {
	const [showAllShifts, setShowAllShifts] = useState(false)

	const visibleSchedules = showAllShifts
		? schedules
		: schedules.slice(0, DEFAULT_VISIBLE_SHIFTS)

	return (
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
												onClick={() => onBookDate(dateStr)}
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
	)
}

export default VetSchedulesSidebar
