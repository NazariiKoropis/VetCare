// External libraries
import {
	CalendarClock,
	FileHeart,
	MessageSquarePlus,
	PawPrint,
	RotateCcw,
	Stethoscope,
	User,
} from 'lucide-react'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import {
	formatDate,
	formatDuration,
	formatPrice,
	formatVetName,
} from '@utils/formatters.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Modal from '@ui/Modal.jsx'

function AppointmentDetailsModal({
	isOpen,
	onClose,
	appointment,
	existingReview,
	onCancelRequest,
	onReviewRequest,
	onRebookRequest,
}) {
	if (!appointment) return null

	const isActive =
		appointment.status === APPOINTMENT_STATUS.PENDING ||
		appointment.status === APPOINTMENT_STATUS.CONFIRMED
	const isCompleted = appointment.status === APPOINTMENT_STATUS.COMPLETED
	const medicalRecordId = appointment.medicalRecord?.id
	const canCancel = isActive && !medicalRecordId

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="Деталі візиту"
			description="Повна інформація про запланований або завершений прийом."
			size="md"
			footer={
				<div className="flex w-full flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						{canCancel ? (
							<Button
								variant="danger"
								size="sm"
								onClick={() => {
									onClose?.()
									onCancelRequest?.(appointment)
								}}
							>
								Скасувати запис
							</Button>
						) : null}

						{isCompleted ? (
							<>
								{onRebookRequest ? (
									<Button
										variant="secondary"
										size="sm"
										leftIcon={<RotateCcw className="h-4 w-4" />}
										onClick={() => {
											onClose?.()
											onRebookRequest(appointment)
										}}
									>
										Повторити запис
									</Button>
								) : null}
								<Button
									variant="outline"
									size="sm"
									leftIcon={<MessageSquarePlus className="h-4 w-4" />}
									onClick={() => {
										onClose?.()
										onReviewRequest?.(appointment, existingReview)
									}}
								>
									{existingReview ? 'Редагувати відгук' : 'Залишити відгук'}
								</Button>
							</>
						) : null}
					</div>

					<Button
						variant="outline"
						size="sm"
						onClick={onClose}
					>
						Закрити
					</Button>
				</div>
			}
		>
			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-subtle/60 px-4 py-3">
					<div className="flex items-center gap-2 text-sm font-bold text-ink tabular-nums">
						<CalendarClock
							aria-hidden="true"
							className="h-4 w-4 text-primary"
						/>
						<span>
							{formatDate(appointment.date)} · {appointment.startTime}
							{appointment.endTime ? ` – ${appointment.endTime}` : ''}
						</span>
					</div>
					<Badge
						variant={appointment.status}
						size="sm"
					>
						{APPOINTMENT_STATUS_LABELS[appointment.status] ||
							appointment.status}
					</Badge>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div className="rounded-xl border border-border-subtle bg-surface p-3.5">
						<p className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
							<Stethoscope
								aria-hidden="true"
								className="h-3.5 w-3.5"
							/>
							Послуга
						</p>
						<p className="mt-1 text-sm font-bold text-ink">
							{appointment.service?.title || 'Ветеринарний прийом'}
						</p>
						<p className="mt-0.5 text-xs text-ink-muted tabular-nums">
							{formatDuration(appointment.service?.durationMinutes)} ·{' '}
							{formatPrice(appointment.service?.price, 'грн')}
						</p>
					</div>

					<div className="rounded-xl border border-border-subtle bg-surface p-3.5">
						<p className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
							<User
								aria-hidden="true"
								className="h-3.5 w-3.5"
							/>
							Лікар
						</p>
						<p className="mt-1 text-sm font-bold text-ink">
							{formatVetName(appointment.vet)}
						</p>
						{appointment.vet?.specialization ? (
							<p className="mt-0.5 truncate text-xs text-ink-muted">
								{appointment.vet.specialization}
							</p>
						) : null}
					</div>
				</div>

				<div className="rounded-xl border border-border-subtle bg-surface p-3.5">
					<p className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
						<PawPrint
							aria-hidden="true"
							className="h-3.5 w-3.5"
						/>
						Улюбленець
					</p>
					<div className="mt-1 flex items-center justify-between gap-2">
						<span className="text-sm font-bold text-ink">
							{appointment.pet?.name || '—'}
							{appointment.pet?.species?.name ? (
								<span className="ml-1.5 font-normal text-ink-muted">
									({appointment.pet.species.name})
								</span>
							) : null}
						</span>
						{appointment.pet?.id ? (
							<Button
								type="link"
								to={`${ROUTES.CLIENT.PETS}/${encodeURIComponent(appointment.pet.id)}`}
								variant="ghost"
								size="sm"
								onClick={onClose}
								className="text-primary"
							>
								Профіль
							</Button>
						) : null}
					</div>
				</div>

				{appointment.notes ? (
					<div className="rounded-xl border border-border-subtle bg-subtle/40 p-3.5">
						<p className="text-xs font-medium text-ink-faint">
							Коментар до запису
						</p>
						<p className="mt-1 text-sm leading-relaxed text-ink-muted">
							{appointment.notes}
						</p>
					</div>
				) : null}

				{medicalRecordId ? (
					<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary-soft/45 px-4 py-3">
						<div className="flex items-center gap-2 text-sm font-medium text-primary">
							<FileHeart
								aria-hidden="true"
								className="h-4.5 w-4.5 shrink-0"
							/>
							<span>Протокол огляду сформовано</span>
						</div>
						<Button
							type="link"
							to={`${ROUTES.CLIENT.MEDICAL_CARDS}/${encodeURIComponent(medicalRecordId)}`}
							size="sm"
							onClick={onClose}
						>
							Відкрити медкартку
						</Button>
					</div>
				) : null}
			</div>
		</Modal>
	)
}

export default AppointmentDetailsModal