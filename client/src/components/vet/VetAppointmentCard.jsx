// External libraries
import {
	CalendarDays,
	CheckCircle2,
	Clock,
	FileHeart,
	MessageSquareText,
	User,
	XCircle,
} from 'lucide-react'

// Constants, config & utils
import {
	ALLOWED_VET_STATUS_TRANSITIONS,
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { getPetSpeciesTheme } from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { formatDate, formatDuration } from '@utils/formatters.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const STATUS_ACTION_META = {
	[APPOINTMENT_STATUS.CONFIRMED]: {
		label: 'Підтвердити',
		variant: 'secondary',
		icon: CheckCircle2,
	},
	[APPOINTMENT_STATUS.COMPLETED]: {
		label: 'Завершити',
		variant: 'primary',
		icon: CheckCircle2,
	},
	[APPOINTMENT_STATUS.CANCELLED]: {
		label: 'Скасувати',
		variant: 'ghost',
		icon: XCircle,
		className: 'text-danger hover:bg-danger-soft hover:text-danger',
	},
}

const getOwnerName = (pet) => {
	const owner = pet?.owner
	const full = [owner?.firstName, owner?.lastName].filter(Boolean).join(' ').trim()
	return full || owner?.email || 'Клієнт'
}

function VetAppointmentCard({
	appointment,
	onStatusChange,
	updatingId = '',
	showDate = true,
}) {
	const status = appointment.status
	const hasMedicalRecord = Boolean(appointment.medicalRecord?.id)
	const isUpdating = updatingId === appointment.id

	const rawTransitions = ALLOWED_VET_STATUS_TRANSITIONS[status] || []
	const allowedTransitions = rawTransitions.filter((nextStatus) => {
		if (hasMedicalRecord && nextStatus !== APPOINTMENT_STATUS.COMPLETED) {
			return false
		}
		return true
	})

	const service = appointment.service
	const category = service?.category
	const categoryName =
		typeof category === 'object' ? category?.name : category || ''
	const categoryBadgeStyle =
		typeof category === 'object' ? getHexBadgeStyle(category?.color) : undefined

	const pet = appointment.pet
	const species = pet?.species
	const speciesTheme = getPetSpeciesTheme(species)
	const speciesName = species?.name || speciesTheme.label

	return (
		<Card
			padding="md"
			hover
			className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
		>
			<div className="min-w-0 flex-1 space-y-2.5">
				{/* Time, date, status */}
				<div className="flex flex-wrap items-center gap-2">
					{showDate ? (
						<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted tabular-nums">
							<CalendarDays
								aria-hidden="true"
								className="h-4 w-4 text-ink-faint"
							/>
							{formatDate(appointment.date)}
						</span>
					) : null}

					<span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft/70 px-2.5 py-1 text-sm font-bold text-primary tabular-nums">
						<Clock
							aria-hidden="true"
							className="h-3.5 w-3.5"
						/>
						{appointment.startTime}
						{appointment.endTime ? ` – ${appointment.endTime}` : ''}
					</span>

					{service?.durationMinutes ? (
						<span className="text-xs font-medium text-ink-faint tabular-nums">
							{formatDuration(service.durationMinutes)}
						</span>
					) : null}

					<Badge
						variant={status}
						size="sm"
					>
						{APPOINTMENT_STATUS_LABELS[status] || status}
					</Badge>
				</div>

				{/* Service + category badge */}
				<div className="flex flex-wrap items-center gap-2">
					<h3 className="text-base font-bold leading-snug text-ink">
						{service?.title || 'Ветеринарний прийом'}
					</h3>

					{categoryName ? (
						categoryBadgeStyle ? (
							<span
								style={categoryBadgeStyle}
								className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
							>
								{categoryName}
							</span>
						) : (
							<Badge
								variant="primary"
								size="sm"
							>
								{categoryName}
							</Badge>
						)
					) : null}
				</div>

				{/* Pet species + owner */}
				<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-muted sm:text-sm">
					<span className="inline-flex items-center gap-1.5 font-semibold text-ink">
						{speciesTheme.iconDataUri ? (
							<img
								src={speciesTheme.iconDataUri}
								alt=""
								aria-hidden="true"
								className="h-4 w-4 shrink-0"
							/>
						) : null}
						<span>{pet?.name || 'Тварина'}</span>
						<span
							className="rounded-full border px-2 py-0.5 text-[11px] font-medium"
							style={{
								borderColor: `color-mix(in srgb, ${speciesTheme.accent} 32%, transparent)`,
								backgroundColor: `color-mix(in srgb, ${speciesTheme.accent} 10%, transparent)`,
								color: 'var(--text-primary)',
							}}
						>
							{speciesName}
						</span>
					</span>

					<span className="inline-flex items-center gap-1.5">
						<User
							aria-hidden="true"
							className="h-3.5 w-3.5 text-ink-faint"
						/>
						{getOwnerName(pet)}
					</span>
				</div>

				{/* Owner complaint / notes */}
				{appointment.notes ? (
					<div className="flex items-start gap-2 rounded-xl border border-border-subtle bg-subtle/50 px-3 py-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
						<MessageSquareText
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint"
						/>
						<p className="line-clamp-2">{appointment.notes}</p>
					</div>
				) : null}
			</div>

			{/* Actions */}
			<div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-3 lg:flex-col lg:items-stretch lg:border-t-0 lg:pt-0">
				{allowedTransitions.map((nextStatus) => {
					const meta = STATUS_ACTION_META[nextStatus]
					if (!meta) return null
					const ActionIcon = meta.icon

					return (
						<Button
							key={nextStatus}
							size="sm"
							variant={meta.variant}
							loading={isUpdating}
							disabled={Boolean(updatingId) && !isUpdating}
							leftIcon={<ActionIcon className="h-4 w-4" />}
							onClick={() => onStatusChange?.(appointment, nextStatus)}
							className={meta.className}
						>
							{meta.label}
						</Button>
					)
				})}

				<Button
					type="link"
					to={`${ROUTES.VET.ROOT}/appointments/${encodeURIComponent(appointment.id)}`}
					size="sm"
					variant="outline"
					leftIcon={<FileHeart className="h-4 w-4" />}
				>
					{hasMedicalRecord ? 'Протокол' : 'Картка прийому'}
				</Button>
			</div>
		</Card>
	)
}

export default VetAppointmentCard