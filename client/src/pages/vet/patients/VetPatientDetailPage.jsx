// External libraries
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
	ArrowLeft,
	CalendarClock,
	FileHeart,
	Hash,
	Mail,
	Phone,
	RefreshCw,
	Scale,
	User,
	UserX,
} from 'lucide-react'

// API & hooks
import { usePet } from '@hooks/usePets.js'

// Constants, config & utils
import { APPOINTMENT_STATUS_LABELS } from '@constants/appointments.js'
import {
	PET_GENDER_LABELS,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
} from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import MedicalAttachmentsList from '@components/medical-records/MedicalAttachmentsList.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const getPersonName = (user) =>
	[user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
	user?.email ||
	'—'

function VetPatientDetailPage() {
	const { id } = useParams()
	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)

	const {
		data: petResponse,
		isPending,
		isError,
		error,
		refetch,
	} = usePet(id)

	const pet = petResponse?.data?.pet
	const errorStatus = error?.response?.status
	const isNotFound =
		errorStatus === 404 || errorStatus === 400 || (!isPending && !isError && !pet)

	if (isPending) {
		return (
			<div
				aria-busy="true"
				aria-label="Завантаження картки пацієнта"
				className="mx-auto max-w-6xl space-y-6 animate-pulse"
			>
				<div className="h-9 w-40 rounded-xl bg-subtle" />
				<Card className="h-52 bg-subtle/60" />
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<Card className="h-64 bg-subtle/60" />
					<Card className="h-64 bg-subtle/60" />
				</div>
			</div>
		)
	}

	if (isNotFound) {
		return (
			<div className="mx-auto max-w-3xl py-8">
				<EmptyState
					icon={UserX}
					title="Картку пацієнта не знайдено"
					description="Можливо, профіль тварини видалено або посилання некоректне."
					action={
						<Button
							type="link"
							to={ROUTES.VET.PATIENTS}
							leftIcon={<ArrowLeft className="h-4 w-4" />}
						>
							До бази пацієнтів
						</Button>
					}
				/>
			</div>
		)
	}

	if (isError) {
		return (
			<Card className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 sm:flex-row">
				<p className="text-sm text-ink-muted">
					{getErrorMessage(error, 'Не вдалося завантажити картку пацієнта.')}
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
		)
	}

	const species = pet.species
	const speciesTheme = getPetSpeciesTheme(species)
	const themeProps = getPetSpeciesThemeProps(species, { enableCursor: false })
	const resolvedPhotoUrl = getMediaUrl(pet.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const appointments = Array.isArray(pet.appointments) ? pet.appointments : []
	const medicalRecords = Array.isArray(pet.medicalRecords)
		? pet.medicalRecords
		: []
	const latestRecord = medicalRecords[0] || null
	const owner = pet.owner

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<div>
				<Button
					type="link"
					to={ROUTES.VET.PATIENTS}
					variant="ghost"
					size="sm"
					leftIcon={<ArrowLeft className="h-4 w-4" />}
				>
					База пацієнтів
				</Button>
			</div>

			{/* Header card with delicate species background */}
			<Card
				padding="md"
				{...themeProps}
				className={cn('species-theme-surface sm:p-7')}
			>
				<div className="space-y-5 rounded-2xl border border-border-subtle/80 bg-surface/92 p-5 shadow-xs backdrop-blur-[2px] sm:p-6">
					<div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
							<div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs">
								{showPhoto ? (
									<img
										src={resolvedPhotoUrl}
										alt={pet.name}
										onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
										className="h-full w-full object-cover"
									/>
								) : (
									<span className="flex h-full w-full items-center justify-center bg-surface">
										<img
											src={speciesTheme.iconDataUri}
											alt=""
											aria-hidden="true"
											className="h-12 w-12"
										/>
									</span>
								)}
							</div>

							<div className="space-y-2">
								<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
									{pet.name}
								</h1>
								<div className="flex flex-wrap items-center gap-2">
									<Badge
										variant="primary"
										size="md"
									>
										{species?.name || speciesTheme.label}
									</Badge>
									{pet.gender ? (
										<Badge
											variant="neutral"
											size="md"
										>
											{PET_GENDER_LABELS[pet.gender] || pet.gender}
										</Badge>
									) : null}
									{pet.breed ? (
										<Badge
											variant="neutral"
											size="md"
										>
											{pet.breed}
										</Badge>
									) : null}
								</div>
							</div>
						</div>

						{owner ? (
							<div className="rounded-xl border border-border-subtle bg-subtle/60 px-4 py-3 text-xs text-ink-muted sm:min-w-60">
								<p className="text-[11px] font-semibold text-ink-faint uppercase">
									Власник
								</p>
								<p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink">
									<User
										aria-hidden="true"
										className="h-3.5 w-3.5 text-primary"
									/>
									{getPersonName(owner)}
								</p>
								{owner.phone ? (
									<a
										href={`tel:${owner.phone}`}
										className="mt-1 flex items-center gap-1.5 hover:text-primary"
									>
										<Phone
											aria-hidden="true"
											className="h-3.5 w-3.5 text-ink-faint"
										/>
										{owner.phone}
									</a>
								) : (
									<p className="mt-1 flex items-center gap-1.5 text-ink-faint">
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
										className="mt-0.5 flex items-center gap-1.5 hover:text-primary"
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
					</div>

					<div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 text-sm sm:grid-cols-3">
						{pet.birthDate ? (
							<div className="flex items-center gap-2.5 rounded-xl bg-subtle/60 px-3.5 py-2.5">
								<CalendarClock
									aria-hidden="true"
									className="h-4 w-4 text-primary"
								/>
								<div>
									<p className="text-[11px] text-ink-faint">Дата народження</p>
									<p className="font-semibold text-ink tabular-nums">
										{formatDate(pet.birthDate)}
									</p>
								</div>
							</div>
						) : null}
						{pet.weight !== null && pet.weight !== undefined ? (
							<div className="flex items-center gap-2.5 rounded-xl bg-subtle/60 px-3.5 py-2.5">
								<Scale
									aria-hidden="true"
									className="h-4 w-4 text-primary"
								/>
								<div>
									<p className="text-[11px] text-ink-faint">Вага</p>
									<p className="font-semibold text-ink tabular-nums">
										{pet.weight} кг
									</p>
								</div>
							</div>
						) : null}
						{pet.microchipNumber ? (
							<div className="flex items-center gap-2.5 rounded-xl bg-subtle/60 px-3.5 py-2.5">
								<Hash
									aria-hidden="true"
									className="h-4 w-4 text-primary"
								/>
								<div>
									<p className="text-[11px] text-ink-faint">Мікрочіп</p>
									<p className="font-semibold text-ink tabular-nums">
										{pet.microchipNumber}
									</p>
								</div>
							</div>
						) : null}
					</div>
				</div>
			</Card>

			{/* Quick exam context */}
			{(pet.additionalData || latestRecord) ? (
				<Card
					padding="md"
					className="grid grid-cols-1 gap-4 md:grid-cols-2"
				>
					<div className="space-y-1">
						<p className="text-xs font-semibold tracking-wider text-ink-faint uppercase">
							Нотатки / особливості пацієнта
						</p>
						<p className="text-sm leading-relaxed text-ink-muted">
							{pet.additionalData || 'Додаткові примітки не вказані.'}
						</p>
					</div>

					{latestRecord ? (
						<div className="space-y-1 border-t border-border-subtle pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-4">
							<p className="text-xs font-semibold tracking-wider text-ink-faint uppercase">
								Останній діагноз ({formatDate(latestRecord.createdAt)})
							</p>
							<p className="text-sm font-bold text-ink">
								{latestRecord.diagnosis}
							</p>
							{latestRecord.prescription ? (
								<p className="text-xs text-ink-muted">
									Призначення: {latestRecord.prescription}
								</p>
							) : null}
						</div>
					) : null}
				</Card>
			) : null}

			{/* History grid */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* Appointments timeline */}
				<section className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-xl font-bold text-ink">Історія візитів</h2>
						<span className="text-xs font-medium text-ink-muted tabular-nums">
							{appointments.length}
						</span>
					</div>

					{appointments.length === 0 ? (
						<EmptyState
							icon={CalendarClock}
							title="Візитів ще не було"
							description="Хронологія прийомів пацієнта зʼявиться тут."
						/>
					) : (
						<div className="space-y-3">
							{appointments.map((appt) => (
								<Card
									key={appt.id}
									padding="md"
									className="space-y-2"
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="text-sm font-bold text-ink tabular-nums">
											{formatDate(appt.date)} · {appt.startTime}
										</span>
										<Badge
											variant={appt.status}
											size="sm"
										>
											{APPOINTMENT_STATUS_LABELS[appt.status] || appt.status}
										</Badge>
									</div>
									<p className="text-sm font-semibold text-ink">
										{appt.service?.title || 'Ветеринарний прийом'}
									</p>
									<div className="flex items-center justify-between gap-2 pt-1 text-xs text-ink-muted">
										<span>Лікар: {getPersonName(appt.vet?.user)}</span>
										<Button
											type="link"
											to={`${ROUTES.VET.ROOT}/appointments/${encodeURIComponent(appt.id)}`}
											variant="ghost"
											size="sm"
											className="text-primary"
										>
											Відкрити прийом
										</Button>
									</div>
								</Card>
							))}
						</div>
					)}
				</section>

				{/* Medical protocols timeline */}
				<section className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-xl font-bold text-ink">Медичні протоколи</h2>
						<span className="text-xs font-medium text-ink-muted tabular-nums">
							{medicalRecords.length}
						</span>
					</div>

					{medicalRecords.length === 0 ? (
						<EmptyState
							icon={FileHeart}
							title="Протоколів огляду ще немає"
							description="Після завершених прийомів усі протоколи та вкладення відображатимуться тут."
						/>
					) : (
						<div className="space-y-3">
							{medicalRecords.map((record) => (
								<Card
									key={record.id}
									padding="md"
									className="space-y-3"
								>
									<div className="flex flex-wrap items-start justify-between gap-2">
										<div>
											<h3 className="text-sm font-bold text-ink">
												{record.diagnosis}
											</h3>
											<p className="text-xs text-ink-faint">
												{getPersonName(record.vet?.user)}
											</p>
										</div>
										<span className="text-xs text-ink-faint tabular-nums">
											{formatDate(record.createdAt)}
										</span>
									</div>

									{record.anamnesis ? (
										<p className="text-xs leading-relaxed text-ink-muted">
											<strong className="text-ink">Анамнез:</strong>{' '}
											{record.anamnesis}
										</p>
									) : null}

									{record.treatmentPlan ? (
										<p className="text-xs leading-relaxed text-ink-muted">
											<strong className="text-ink">План:</strong>{' '}
											{record.treatmentPlan}
										</p>
									) : null}

									{record.prescription ? (
										<p className="text-xs leading-relaxed text-ink-muted">
											<strong className="text-ink">Призначення:</strong>{' '}
											{record.prescription}
										</p>
									) : null}

									{Array.isArray(record.attachments) &&
									record.attachments.length > 0 ? (
										<div className="border-t border-border-subtle pt-3">
											<MedicalAttachmentsList attachments={record.attachments} />
										</div>
									) : null}

									{record.appointmentId ? (
										<div className="flex justify-end">
											<Button
												type="link"
												to={`${ROUTES.VET.ROOT}/appointments/${encodeURIComponent(record.appointmentId)}`}
												variant="ghost"
												size="sm"
												className="text-primary"
											>
												Редагувати протокол
											</Button>
										</div>
									) : null}
								</Card>
							))}
						</div>
					)}
				</section>
			</div>
		</div>
	)
}

export default VetPatientDetailPage