// External libraries
import { CalendarClock, PawPrint, RefreshCw, Stethoscope, User } from 'lucide-react'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'
import { formatDate, formatPrice } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

function LatestAppointmentCard({
	appointment,
	isPending,
	isError,
	error,
	onRefetch,
	onCancel,
}) {
	const canCancel =
		appointment &&
		(appointment.status === APPOINTMENT_STATUS.PENDING ||
			appointment.status === APPOINTMENT_STATUS.CONFIRMED)

	return (
		<section
			aria-labelledby="latest-appointment-heading"
			className="space-y-4"
		>
			<div className="flex items-center justify-between gap-2">
				<h2
					id="latest-appointment-heading"
					className="text-xl font-bold tracking-tight text-ink"
				>
					Найближчий актуальний запис
				</h2>
				<Button
					type="link"
					to={ROUTES.CLIENT.APPOINTMENTS}
					variant="ghost"
					size="sm"
					className="text-primary"
				>
					Усі записи
				</Button>
			</div>

			{isPending ? (
				<Card className="h-36 animate-pulse bg-subtle/60" />
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(
							error,
							'Не вдалося завантажити актуальний запис.'
						)}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={onRefetch}
					>
						Повторити
					</Button>
				</Card>
			) : !appointment ? (
				<EmptyState
					icon={CalendarClock}
					title="Немає запланованих візитів"
					description="Оберіть послугу, зручний час та запишіть улюбленця на огляд онлайн."
					action={
						<Button
							type="link"
							to={ROUTES.CLIENT.BOOKING}
						>
							Записатися на прийом
						</Button>
					}
				/>
			) : (
				<Card
					padding="md"
					className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
				>
					<div className="min-w-0 flex-1 space-y-2.5">
						<div className="flex flex-wrap items-center gap-2">
							<Badge
								variant={appointment.status}
								size="sm"
							>
								{APPOINTMENT_STATUS_LABELS[appointment.status] ||
									appointment.status}
							</Badge>
							<span className="text-sm font-bold text-ink tabular-nums">
								{formatDate(appointment.date)} · {appointment.startTime}
								{appointment.endTime ? `–${appointment.endTime}` : ''}
							</span>
						</div>

						<div className="space-y-1">
							<h3 className="text-base font-bold text-ink">
								{appointment.service?.title || 'Ветеринарний прийом'}
							</h3>
							<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
								<span className="inline-flex items-center gap-1.5">
									<User
										aria-hidden="true"
										className="h-4 w-4 text-ink-faint"
									/>
									{getVetName(appointment.vet)}
								</span>
								<span className="inline-flex items-center gap-1.5">
									<PawPrint
										aria-hidden="true"
										className="h-4 w-4 text-ink-faint"
									/>
									{appointment.pet?.name || 'Улюбленець'}
								</span>
								{appointment.service?.price !== undefined ? (
									<span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
										<Stethoscope
											aria-hidden="true"
											className="h-4 w-4 text-ink-faint"
										/>
										{formatPrice(appointment.service.price, 'грн')}
									</span>
								) : null}
							</div>
						</div>
					</div>

					<div className="flex shrink-0 flex-wrap items-center gap-2">
						<Button
							type="link"
							to={ROUTES.CLIENT.APPOINTMENTS}
							variant="outline"
							size="sm"
						>
							Деталі
						</Button>
						{canCancel ? (
							<Button
								variant="ghost"
								size="sm"
								onClick={() => onCancel(appointment)}
								className="text-danger hover:bg-danger-soft hover:text-danger"
							>
								Скасувати
							</Button>
						) : null}
					</div>
				</Card>
			)}
		</section>
	)
}

export default LatestAppointmentCard
