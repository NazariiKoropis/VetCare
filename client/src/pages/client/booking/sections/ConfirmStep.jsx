// External libraries
import {
	AlertCircle,
	CalendarDays,
	Clock,
	PawPrint,
	Stethoscope,
	User,
} from 'lucide-react'

// Constants, config & utils
import { formatDate, formatDuration, formatPrice } from '@utils/formatters.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import Textarea from '@ui/Textarea.jsx'

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

function ConfirmStep({
	service,
	vet,
	date,
	slot,
	pet,
	notes,
	onNotesChange,
	submitError,
	isSlotConflict,
	onGoToSlots,
}) {
	return (
		<div className="space-y-5">
			<div className="space-y-1">
				<h2 className="text-xl font-bold tracking-tight text-ink">
					5. Перевірте дані запису
				</h2>
				<p className="text-sm text-ink-muted">
					Переконайтеся, що послуга, лікар, час та улюбленець обрані вірно.
				</p>
			</div>

			{submitError ? (
				<div
					role="alert"
					className="flex flex-col gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3.5 text-sm text-danger sm:flex-row sm:items-center sm:justify-between"
				>
					<div className="flex items-start gap-2.5">
						<AlertCircle
							aria-hidden="true"
							className="mt-0.5 h-4.5 w-4.5 shrink-0"
						/>
						<span>{submitError}</span>
					</div>
					{isSlotConflict ? (
						<Button
							size="sm"
							variant="outline"
							onClick={onGoToSlots}
							className="shrink-0 border-danger/40 text-danger hover:bg-danger/10"
						>
							Обрати інший слот
						</Button>
					) : null}
				</div>
			) : null}

			<Card
				padding="md"
				className="grid grid-cols-1 gap-4 sm:grid-cols-2"
			>
				<div className="flex items-start gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
						<Stethoscope
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div className="min-w-0">
						<p className="text-xs font-medium text-ink-faint">Послуга</p>
						<p className="text-sm font-bold text-ink">
							{service?.title || '—'}
						</p>
						<p className="mt-0.5 text-xs text-ink-muted tabular-nums">
							{formatDuration(service?.durationMinutes)} ·{' '}
							{formatPrice(service?.price, 'грн')}
						</p>
					</div>
				</div>

				<div className="flex items-start gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
						<User
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div className="min-w-0">
						<p className="text-xs font-medium text-ink-faint">Лікар</p>
						<p className="text-sm font-bold text-ink">{getVetName(vet)}</p>
						{vet?.specialization ? (
							<p className="mt-0.5 truncate text-xs text-ink-muted">
								{vet.specialization}
							</p>
						) : null}
					</div>
				</div>

				<div className="flex items-start gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
						<CalendarDays
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div className="min-w-0">
						<p className="text-xs font-medium text-ink-faint">Дата та час</p>
						<p className="text-sm font-bold text-ink tabular-nums">
							{formatDate(date)}
						</p>
						<p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-muted tabular-nums">
							<Clock
								aria-hidden="true"
								className="h-3.5 w-3.5 text-ink-faint"
							/>
							{slot?.startTime || '—'}
							{slot?.endTime ? ` – ${slot.endTime}` : ''}
						</p>
					</div>
				</div>

				<div className="flex items-start gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
						<PawPrint
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div className="min-w-0">
						<p className="text-xs font-medium text-ink-faint">Улюбленець</p>
						<p className="text-sm font-bold text-ink">{pet?.name || '—'}</p>
						{pet?.species?.name ? (
							<p className="mt-0.5 text-xs text-ink-muted">
								{pet.species.name}
								{pet.breed ? ` · ${pet.breed}` : ''}
							</p>
						) : null}
					</div>
				</div>
			</Card>

			<Textarea
				label="Коментар для лікаря (опціонально)"
				rows={3}
				maxLength={1000}
				placeholder="Опишіть скарги, особливості поведінки або запитання..."
				value={notes}
				onChange={(event) => onNotesChange(event.target.value)}
			/>
		</div>
	)
}

export default ConfirmStep