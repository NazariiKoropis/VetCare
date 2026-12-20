// External libraries
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	CalendarClock,
	CalendarPlus,
	ChevronLeft,
	ChevronRight,
	Clock,
	Coffee,
	Layers,
	Pencil,
	Plus,
	RefreshCw,
	Stethoscope,
	Trash2,
} from 'lucide-react'

// API & hooks
import { useDeleteSchedule, useVetSchedules } from '@hooks/useSchedules.js'
import { useVets } from '@hooks/useVets.js'

// Constants, config & utils
import { env } from '@config/env.js'
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import BulkScheduleModal from '@pages/admin/schedules/sections/BulkScheduleModal.jsx'
import ScheduleFormModal from '@pages/admin/schedules/sections/ScheduleFormModal.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import SearchableSelect from '@ui/SearchableSelect.jsx'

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

const getMonthBounds = (dateStr) => {
	const [y, m] = dateStr.split('-').map(Number)
	const first = new Date(Date.UTC(y, m - 1, 1))
	const last = new Date(Date.UTC(y, m, 0))
	return {
		from: first.toISOString().slice(0, 10),
		to: last.toISOString().slice(0, 10),
		daysCount: last.getUTCDate(),
	}
}

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

const VIEW_MODES = [
	{ id: 'day', label: 'День' },
	{ id: 'week', label: 'Тиждень' },
	{ id: 'month', label: 'Місяць' },
]

function AdminSchedulesPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const todayStr = useMemo(() => getTodayDateString(), [])

	const [viewMode, setViewMode] = useState('week')
	const [anchorDate, setAnchorDate] = useState(todayStr)
	const [editingSchedule, setEditingSchedule] = useState(null)
	const [createDate, setCreateDate] = useState('')
	const [isSingleOpen, setIsSingleOpen] = useState(false)
	const [isBulkOpen, setIsBulkOpen] = useState(false)
	const [deletingSchedule, setDeletingSchedule] = useState(null)

	const { data: vetsResponse, isPending: isVetsPending } = useVets({
		page: 1,
		limit: 100,
	})
	const vets = useMemo(() => vetsResponse?.data?.vets ?? [], [vetsResponse])
	const urlVetId = searchParams.get('vetId') || ''
	const selectedVetId = urlVetId || vets[0]?.userId || vets[0]?.id || ''

	const vetOptions = vets.map((vet) => ({
		value: vet.userId || vet.id,
		label: getVetName(vet),
		subtitle: vet.specialization,
	}))

	const { rangeFrom, rangeTo, datesList } = useMemo(() => {
		if (viewMode === 'day') {
			return { rangeFrom: anchorDate, rangeTo: anchorDate, datesList: [anchorDate] }
		}
		if (viewMode === 'month') {
			const { from, to, daysCount } = getMonthBounds(anchorDate)
			return {
				rangeFrom: from,
				rangeTo: to,
				datesList: Array.from({ length: daysCount }, (_, i) => addDays(from, i)),
			}
		}
		const monday = getMondayOfWeek(anchorDate)
		const end = addDays(monday, 6)
		return {
			rangeFrom: monday,
			rangeTo: end,
			datesList: Array.from({ length: 7 }, (_, i) => addDays(monday, i)),
		}
	}, [viewMode, anchorDate])

	const {
		data: schedulesResponse,
		isPending: isSchedulesPending,
		isError,
		error,
		refetch,
	} = useVetSchedules(
		selectedVetId,
		{ from: rangeFrom, to: rangeTo, limit: 60, sortBy: 'date', sortOrder: 'asc' },
		{ enabled: Boolean(selectedVetId) }
	)

	const deleteMutation = useDeleteSchedule()

	const shiftsByDate = useMemo(() => {
		const map = new Map()
		for (const shift of schedulesResponse?.data?.schedules ?? []) {
			const key = typeof shift.date === 'string' ? shift.date.slice(0, 10) : ''
			if (key) map.set(key, shift)
		}
		return map
	}, [schedulesResponse])

	const shiftAnchor = (direction) => {
		if (viewMode === 'day') setAnchorDate((prev) => addDays(prev, direction))
		else if (viewMode === 'week')
			setAnchorDate((prev) => addDays(prev, direction * 7))
		else {
			const [y, m] = anchorDate.split('-').map(Number)
			const next = new Date(Date.UTC(y, m - 1 + direction, 1))
			setAnchorDate(next.toISOString().slice(0, 10))
		}
	}

	const handleConfirmDelete = async () => {
		if (!deletingSchedule?.id) return
		try {
			const response = await deleteMutation.mutateAsync(deletingSchedule.id)
			toast.success(response?.message || 'Зміну видалено')
			setDeletingSchedule(null)
		} catch (err) {
			toast.error(getErrorMessage(err, 'Не вдалося видалити зміну.'))
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Графіки роботи
					</h1>
					<p className="text-sm text-ink-muted">
						Плануйте робочі зміни та перерви лікарів індивідуально або пакетно.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						disabled={!selectedVetId}
						leftIcon={<Layers className="h-4 w-4" />}
						onClick={() => setIsBulkOpen(true)}
					>
						Пакетне планування
					</Button>
					<Button
						size="sm"
						disabled={!selectedVetId}
						leftIcon={<CalendarPlus className="h-4 w-4" />}
						onClick={() => {
							setEditingSchedule(null)
							setCreateDate(anchorDate >= todayStr ? anchorDate : todayStr)
							setIsSingleOpen(true)
						}}
					>
						Додати зміну
					</Button>
				</div>
			</div>

			{/* Controls */}
			<Card padding="md" className="space-y-4">
				<div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
					<div className="md:col-span-6">
						<SearchableSelect
							ariaLabel="Оберіть ветеринара"
							icon={Stethoscope}
							isLoading={isVetsPending}
							disabled={isVetsPending || vetOptions.length === 0}
							placeholder={
								isVetsPending ? 'Завантаження лікарів...' : 'Оберіть лікаря'
							}
							searchPlaceholder="Пошук лікаря за імʼям або спеціалізацією..."
							options={vetOptions}
							value={selectedVetId}
							onChange={(nextVetId) => setSearchParams({ vetId: nextVetId })}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-1.5 md:col-span-6 md:justify-end">
						{VIEW_MODES.map((mode) => (
							<button
								key={mode.id}
								type="button"
								onClick={() => setViewMode(mode.id)}
								className={cn(
									'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
									viewMode === mode.id
										? 'border-primary bg-primary text-primary-foreground'
										: 'border-border-subtle bg-surface text-ink-muted hover:text-ink'
								)}
							>
								{mode.label}
							</button>
						))}
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							leftIcon={<ChevronLeft className="h-4 w-4" />}
							onClick={() => shiftAnchor(-1)}
						>
							Назад
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setAnchorDate(todayStr)}
						>
							Сьогодні
						</Button>
						<Button
							variant="outline"
							size="sm"
							rightIcon={<ChevronRight className="h-4 w-4" />}
							onClick={() => shiftAnchor(1)}
						>
							Вперед
						</Button>
					</div>

					<span className="inline-flex items-center gap-2 text-sm font-bold text-ink tabular-nums">
						<CalendarClock className="h-4 w-4 text-primary" />
						{rangeFrom === rangeTo
							? formatDate(rangeFrom)
							: `${formatDate(rangeFrom)} – ${formatDate(rangeTo)}`}
					</span>
				</div>
			</Card>

			{/* Grid */}
			{!selectedVetId ? (
				<EmptyState
					icon={CalendarClock}
					title="Оберіть ветеринара"
					description="Виберіть лікаря вище, щоб переглянути або налаштувати його графік."
				/>
			) : isSchedulesPending ? (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{['sc-1', 'sc-2', 'sc-3', 'sc-4'].map((key) => (
						<Card key={key} className="h-36 animate-pulse bg-subtle/60" />
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити розклад.')}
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
			) : (
				<div
					className={cn(
						'grid gap-3',
						viewMode === 'day'
							? 'grid-cols-1 max-w-lg'
							: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
					)}
				>
					{datesList.map((dateStr) => {
						const shift = shiftsByDate.get(dateStr)
						const isPast = dateStr < todayStr
						const isToday = dateStr === todayStr

						return (
							<Card
								key={dateStr}
								padding="md"
								className={cn(
									'flex flex-col justify-between gap-3',
									isToday && 'border-primary/60 bg-primary-soft/20',
									!shift && !isToday && 'bg-subtle/35'
								)}
							>
								<div className="space-y-2">
									<div className="flex items-center justify-between gap-2">
										<p className="text-sm font-bold text-ink tabular-nums">
											{formatDate(dateStr)}
										</p>
										<Badge
											variant={shift ? 'CONFIRMED' : 'neutral'}
											size="sm"
										>
											{shift ? 'Зміна' : 'Вихідний'}
										</Badge>
									</div>

									{shift ? (
										<div className="space-y-1 text-xs tabular-nums">
											<p className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
												<Clock className="h-3.5 w-3.5 text-primary" />
												{shift.startTime} – {shift.endTime}
											</p>
											{shift.breakStart && shift.breakEnd ? (
												<p className="inline-flex items-center gap-1.5 text-ink-muted">
													<Coffee className="h-3 w-3 text-ink-faint" />
													{shift.breakStart} – {shift.breakEnd}
												</p>
											) : null}
										</div>
									) : (
										<p className="text-xs text-ink-muted">Не працює</p>
									)}
								</div>

								<div className="flex items-center justify-end gap-1 border-t border-border-subtle pt-2.5">
									{shift ? (
										<>
											<Button
												size="sm"
												variant="ghost"
												aria-label={`Редагувати зміну ${dateStr}`}
												onClick={() => {
													setEditingSchedule(shift)
													setCreateDate(dateStr)
													setIsSingleOpen(true)
												}}
											>
												<Pencil className="h-3.5 w-3.5" />
											</Button>
											<Button
												size="sm"
												variant="ghost"
												aria-label={`Видалити зміну ${dateStr}`}
												onClick={() => setDeletingSchedule(shift)}
												className="text-danger hover:bg-danger-soft hover:text-danger"
											>
												<Trash2 className="h-3.5 w-3.5" />
											</Button>
										</>
									) : !isPast ? (
										<Button
											size="sm"
											variant="ghost"
											leftIcon={<Plus className="h-3.5 w-3.5" />}
											onClick={() => {
												setEditingSchedule(null)
												setCreateDate(dateStr)
												setIsSingleOpen(true)
											}}
											className="text-primary"
										>
											Додати
										</Button>
									) : null}
								</div>
							</Card>
						)
					})}
				</div>
			)}

			{isSingleOpen ? (
				<ScheduleFormModal
					isOpen={isSingleOpen}
					onClose={() => {
						setIsSingleOpen(false)
						setEditingSchedule(null)
					}}
					vetId={selectedVetId}
					initialDate={createDate}
					schedule={editingSchedule}
				/>
			) : null}

			{isBulkOpen ? (
				<BulkScheduleModal
					isOpen={isBulkOpen}
					onClose={() => setIsBulkOpen(false)}
					vetId={selectedVetId}
					defaultFrom={todayStr}
					defaultTo={addDays(todayStr, 14)}
				/>
			) : null}

			<ConfirmModal
				isOpen={Boolean(deletingSchedule)}
				onClose={() => setDeletingSchedule(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити робочу зміну?"
				description="Якщо на цю дату вже є заплановані прийоми, сервер заборонить видалення."
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default AdminSchedulesPage