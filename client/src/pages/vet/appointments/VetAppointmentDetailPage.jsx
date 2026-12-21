// External libraries
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	ArrowLeft,
	CalendarDays,
	CheckCircle2,
	Clock,
	FileHeart,
	History,
	Mail,
	MessageSquareText,
	PawPrint,
	Phone,
	Printer,
	User,
	XCircle,
} from 'lucide-react'

// API & hooks
import { extractAttachmentFilename } from '@api/medical-records.api.js'
import {
	useAppointment,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useMedicalRecord } from '@hooks/useMedicalRecords.js'
import { usePet } from '@hooks/usePets.js'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { getPetSpeciesTheme } from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import {
	formatDate,
	formatDuration,
	formatFullName,
	formatPrice,
} from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import MedicalRecordForm from '@components/medical-records/MedicalRecordForm.jsx'
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function VetAppointmentDetailPage() {
	const { id } = useParams()
	const [isCancelOpen, setIsCancelOpen] = useState(false)

	const {
		data: appointmentResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useAppointment(id)

	const appointment = appointmentResponse?.data?.appointment
	const medicalRecordId = appointment?.medicalRecord?.id || ''
	const petId = appointment?.pet?.id || ''

	const { data: recordResponse, isPending: isRecordPending } = useMedicalRecord(
		medicalRecordId,
		{ enabled: Boolean(medicalRecordId) }
	)

	const { data: petResponse } = usePet(petId, { enabled: Boolean(petId) })

	const updateStatusMutation = useUpdateAppointmentStatus()

	const errorStatus = error?.response?.status
	const isNotFound =
		errorStatus === 404 ||
		errorStatus === 400 ||
		(!isPending && !isError && !appointment)

	if (isPending) {
		return (
			<div
				aria-busy="true"
				aria-label="Завантаження деталей прийому"
				className="mx-auto max-w-6xl space-y-6 animate-pulse"
			>
				<div className="h-9 w-40 rounded-xl bg-subtle" />
				<Card className="h-44 bg-subtle/60" />
				<Card className="h-96 bg-subtle/60" />
			</div>
		)
	}

	if (isNotFound) {
		return (
			<div className="mx-auto max-w-3xl py-8">
				<EmptyState
					icon={FileHeart}
					title="Прийом не знайдено"
					description="Можливо, запис видалено або посилання некоректне."
					action={
						<Button
							type="link"
							to={ROUTES.VET.APPOINTMENTS}
							leftIcon={<ArrowLeft className="h-4 w-4" />}
						>
							До списку прийомів
						</Button>
					}
				/>
			</div>
		)
	}

	if (isError) {
		return (
			<QueryErrorState
				error={error}
				fallback="Не вдалося завантажити деталі прийому."
				onRetry={refetch}
				className="mx-auto max-w-3xl"
			/>
		)
	}

	const service = appointment.service
	const category = service?.category
	const categoryName =
		typeof category === 'object' ? category?.name : category || ''
	const categoryBadgeStyle =
		typeof category === 'object' ? getHexBadgeStyle(category?.color) : undefined

	const pet = petResponse?.data?.pet || appointment.pet
	const species = pet?.species
	const speciesTheme = getPetSpeciesTheme(species)
	const speciesName = species?.name || speciesTheme.label
	const owner = pet?.owner || appointment.pet?.owner

	const existingRecord = recordResponse?.data?.medicalRecord || null
	const previousRecords = (pet?.medicalRecords ?? [])
		.filter((rec) => rec.id !== medicalRecordId)
		.slice(0, 3)

	const isCancelled = appointment.status === APPOINTMENT_STATUS.CANCELLED
	const isPendingStatus = appointment.status === APPOINTMENT_STATUS.PENDING
	const canCancel =
		!medicalRecordId &&
		(appointment.status === APPOINTMENT_STATUS.PENDING ||
			appointment.status === APPOINTMENT_STATUS.CONFIRMED)

	const handleConfirmStatus = async (nextStatus) => {
		try {
			const response = await updateStatusMutation.mutateAsync({
				id: appointment.id,
				status: nextStatus,
			})
			toast.success(
				response?.message ||
					`Статус змінено: ${APPOINTMENT_STATUS_LABELS[nextStatus] || nextStatus}`
			)
			setIsCancelOpen(false)
		} catch (statusError) {
			toast.error(
				getErrorMessage(statusError, 'Не вдалося змінити статус прийому.')
			)
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6 print:max-w-none print:space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
				<Button
					type="link"
					to={ROUTES.VET.APPOINTMENTS}
					variant="ghost"
					size="sm"
					leftIcon={<ArrowLeft className="h-4 w-4" />}
				>
					Усі прийоми
				</Button>

				<Button
					variant="outline"
					size="sm"
					leftIcon={<Printer className="h-4 w-4" />}
					onClick={() => window.print()}
				>
					Друкувати
				</Button>
			</div>

			{/* Appointment summary card */}
			<Card
				padding="lg"
				className="space-y-5 print:break-inside-avoid print:shadow-none"
			>
				<div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
					<div className="space-y-2.5">
						<div className="flex flex-wrap items-center gap-2">
							<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted tabular-nums">
								<CalendarDays
									aria-hidden="true"
									className="h-4 w-4 text-ink-faint"
								/>
								{formatDate(appointment.date)}
							</span>
							<span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft/70 px-2.5 py-1 text-sm font-bold text-primary tabular-nums">
								<Clock
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
								{appointment.startTime}
								{appointment.endTime ? ` – ${appointment.endTime}` : ''}
							</span>
							<Badge
								variant={appointment.status}
								size="sm"
							>
								{APPOINTMENT_STATUS_LABELS[appointment.status] ||
									appointment.status}
							</Badge>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<h1 className="text-2xl font-bold tracking-tight text-ink">
								{service?.title || 'Ветеринарний прийом'}
							</h1>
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

						<p className="text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
							{formatDuration(service?.durationMinutes)} ·{' '}
							{formatPrice(service?.price, 'грн')}
						</p>
					</div>

					<div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
						{isPendingStatus ? (
							<Button
								size="sm"
								variant="secondary"
								loading={updateStatusMutation.isPending}
								leftIcon={<CheckCircle2 className="h-4 w-4" />}
								onClick={() => handleConfirmStatus(APPOINTMENT_STATUS.CONFIRMED)}
							>
								Підтвердити
							</Button>
						) : null}
						{canCancel ? (
							<Button
								size="sm"
								variant="outline"
								disabled={updateStatusMutation.isPending}
								leftIcon={<XCircle className="h-4 w-4" />}
								onClick={() => setIsCancelOpen(true)}
								className="border-danger/40 text-danger hover:bg-danger-soft"
							>
								Скасувати
							</Button>
						) : null}
					</div>
				</div>

				{appointment.notes ? (
					<div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-subtle/50 px-4 py-3 text-sm text-ink-muted">
						<MessageSquareText
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint"
						/>
						<div>
							<p className="text-xs font-semibold text-ink-faint">
								Коментар / скарга власника
							</p>
							<p className="mt-0.5 leading-relaxed">{appointment.notes}</p>
						</div>
					</div>
				) : null}
			</Card>

			{/* Main grid: protocol form + patient context sidebar */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:block print:space-y-4">
				{/* Medical Record Form */}
				<div className="lg:col-span-8">
					<Card
						padding="lg"
						className="space-y-5 print:hidden"
					>
						<div className="flex items-center gap-2.5 border-b border-border-subtle pb-4">
							<FileHeart
								aria-hidden="true"
								className="h-5 w-5 text-primary"
							/>
							<div>
								<h2 className="text-lg font-bold text-ink">
									{medicalRecordId
										? 'Редагування протоколу огляду'
										: 'Новий протокол огляду'}
								</h2>
								<p className="text-xs text-ink-muted">
									{medicalRecordId
										? 'Оновіть діагноз, призначення або прикріплені файли.'
										: 'Після збереження протоколу прийом автоматично отримає статус «Завершено».'}
								</p>
							</div>
						</div>

						{isCancelled ? (
							<div className="rounded-xl border border-border-subtle bg-subtle/60 p-4 text-sm text-ink-muted">
								Неможливо створити протокол огляду для скасованого прийому.
							</div>
						) : medicalRecordId && isRecordPending ? (
							<div className="h-64 animate-pulse rounded-xl bg-subtle/60" />
						) : (
							<MedicalRecordForm
								key={existingRecord?.id || appointment.id}
								appointmentId={appointment.id}
								existingRecord={existingRecord}
							/>
						)}
					</Card>

					{/* Printable protocol read-view (prevents clipped <textarea> inputs on print) */}
					{existingRecord ? (
						<Card
							padding="lg"
							className="hidden space-y-4 print:block print:break-inside-avoid print:shadow-none"
						>
							<div className="border-b border-border-subtle pb-3">
								<p className="text-xs font-semibold text-ink-muted uppercase">
									Протокол огляду
								</p>
								<h2 className="mt-1 text-xl font-bold text-ink">
									{existingRecord.diagnosis}
								</h2>
							</div>

							{existingRecord.anamnesis ? (
								<div className="space-y-1">
									<h3 className="text-xs font-bold text-ink uppercase">
										Анамнез / Скарги
									</h3>
									<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
										{existingRecord.anamnesis}
									</p>
								</div>
							) : null}

							{existingRecord.treatmentPlan ? (
								<div className="space-y-1">
									<h3 className="text-xs font-bold text-ink uppercase">
										План лікування та рекомендації
									</h3>
									<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
										{existingRecord.treatmentPlan}
									</p>
								</div>
							) : null}

							{existingRecord.prescription ? (
								<div className="space-y-1">
									<h3 className="text-xs font-bold text-ink uppercase">
										Призначення та рецепти
									</h3>
									<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
										{existingRecord.prescription}
									</p>
								</div>
							) : null}

							{Array.isArray(existingRecord.attachments) &&
							existingRecord.attachments.length > 0 ? (
								<div className="space-y-1 border-t border-border-subtle pt-3">
									<h3 className="text-xs font-bold text-ink uppercase">
										Прикріплені файли ({existingRecord.attachments.length})
									</h3>
									<ul className="list-inside list-disc text-xs text-ink-muted">
										{existingRecord.attachments.map((filePath) => (
											<li key={filePath}>
												{extractAttachmentFilename(filePath) || filePath}
											</li>
										))}
									</ul>
								</div>
							) : null}
						</Card>
					) : null}
				</div>

				{/* Patient context sidebar */}
				<div className="space-y-5 lg:col-span-4">
					<Card
						padding="md"
						className="space-y-4 print:break-inside-avoid print:shadow-none"
					>
						<div className="flex items-start justify-between gap-2">
							<div className="flex items-center gap-2.5">
								{speciesTheme.iconDataUri ? (
									<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface">
										<img
											src={speciesTheme.iconDataUri}
											alt=""
											aria-hidden="true"
											className="h-6 w-6"
										/>
									</span>
								) : null}
								<div>
									<h2 className="text-base font-bold text-ink">
										{pet?.name || 'Пацієнт'}
									</h2>
									<Badge
										variant="primary"
										size="sm"
									>
										{speciesName}
									</Badge>
								</div>
							</div>

							{pet?.id ? (
								<Button
									type="link"
									to={`${ROUTES.VET.PATIENTS}/${encodeURIComponent(pet.id)}`}
									variant="ghost"
									size="sm"
									className="text-primary print:hidden"
								>
									Картка
								</Button>
							) : null}
						</div>

						<div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs text-ink-muted tabular-nums">
							{pet?.breed ? (
								<p>
									Порода: <strong className="text-ink">{pet.breed}</strong>
								</p>
							) : null}
							{pet?.weight !== null && pet?.weight !== undefined ? (
								<p>
									Вага: <strong className="text-ink">{pet.weight} кг</strong>
								</p>
							) : null}
							{pet?.birthDate ? (
								<p>
									Дата народження:{' '}
									<strong className="text-ink">
										{formatDate(pet.birthDate)}
									</strong>
								</p>
							) : null}
						</div>

						{pet?.additionalData ? (
							<div className="rounded-xl border border-border-subtle bg-subtle/50 p-3 text-xs leading-relaxed text-ink-muted">
								<p className="font-semibold text-ink">Примітки про пацієнта</p>
								<p className="mt-1">{pet.additionalData}</p>
							</div>
						) : null}

						{owner ? (
							<div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs text-ink-muted">
								<p className="flex items-center gap-1.5 font-semibold text-ink">
									<User
										aria-hidden="true"
										className="h-3.5 w-3.5 text-ink-faint"
									/>
									{formatFullName(owner, 'Клієнт')}
								</p>
								{owner.phone ? (
									<a
										href={`tel:${owner.phone}`}
										className="flex items-center gap-1.5 hover:text-primary"
									>
										<Phone
											aria-hidden="true"
											className="h-3.5 w-3.5 text-ink-faint"
										/>
										{owner.phone}
									</a>
								) : (
									<p className="flex items-center gap-1.5 text-ink-faint">
										<Phone
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
										Телефон не вказано
									</p>
								)}
								{owner.email ? (
									<a
										href={`mailto:${owner.email}`}
										className="flex items-center gap-1.5 hover:text-primary"
									>
										<Mail
											aria-hidden="true"
											className="h-3.5 w-3.5 text-ink-faint"
										/>
										{owner.email}
									</a>
								) : null}
							</div>
						) : null}
					</Card>

					{/* Previous protocols context */}
					<Card
						padding="md"
						className="space-y-3 print:hidden"
					>
						<h3 className="flex items-center gap-2 text-sm font-bold text-ink">
							<History
								aria-hidden="true"
								className="h-4 w-4 text-primary"
							/>
							Попередні діагнози
						</h3>

						{previousRecords.length === 0 ? (
							<p className="text-xs text-ink-muted">
								Попередніх протоколів для цієї тварини ще немає.
							</p>
						) : (
							<ul className="space-y-2.5">
								{previousRecords.map((rec) => (
									<li
										key={rec.id}
										className="rounded-xl border border-border-subtle bg-subtle/40 p-3 text-xs"
									>
										<p className="font-bold text-ink">{rec.diagnosis}</p>
										{rec.prescription ? (
											<p className="mt-1 text-ink-muted line-clamp-2">
												{rec.prescription}
											</p>
										) : null}
										<div className="mt-2 flex items-center justify-between text-ink-faint tabular-nums">
											<span>{formatDate(rec.createdAt)}</span>
											{rec.appointmentId ? (
												<Link
													to={`${ROUTES.VET.ROOT}/appointments/${encodeURIComponent(rec.appointmentId)}`}
													className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
												>
													<PawPrint
														aria-hidden="true"
														className="h-3 w-3"
													/>
													Відкрити
												</Link>
											) : null}
										</div>
									</li>
								))}
							</ul>
						)}
					</Card>
				</div>
			</div>

			<ConfirmModal
				isOpen={isCancelOpen}
				onClose={() => setIsCancelOpen(false)}
				onConfirm={() => handleConfirmStatus(APPOINTMENT_STATUS.CANCELLED)}
				title="Скасувати прийом?"
				description={`Ви впевнені, що хочете скасувати прийом для «${pet?.name || ''}»? 15-хвилинний слот буде звільнено.`}
				confirmText="Скасувати прийом"
				cancelText="Повернутися"
				danger
				loading={updateStatusMutation.isPending}
			/>
		</div>
	)
}

export default VetAppointmentDetailPage