// External libraries
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
	ArrowLeft,
	CalendarClock,
	CalendarPlus,
	FileHeart,
	Hash,
	Pencil,
	RotateCcw,
	Scale,
	User,
	UserX,
} from 'lucide-react'

// API & hooks
import { usePet } from '@hooks/usePets.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import {
	PET_GENDER_LABELS,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
} from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getTodayDateString } from '@utils/date.js'
import { formatDate, formatPrice, formatVetName } from '@utils/formatters.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import PetFormModal from '@components/pets/PetFormModal.jsx'
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function PetDetailPage() {
	const { id } = useParams()
	const navigate = useNavigate()

	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)
	const [isEditModalOpen, setIsEditModalOpen] = useState(false)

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
				aria-label="Завантаження профілю тварини"
				className="mx-auto max-w-6xl space-y-6 animate-pulse"
			>
				<div className="h-9 w-40 rounded-xl bg-subtle" />
				<Card className="h-52 bg-subtle/60" />
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<Card className="h-56 bg-subtle/60" />
					<Card className="h-56 bg-subtle/60" />
				</div>
			</div>
		)
	}

	if (isNotFound) {
		return (
			<div className="mx-auto max-w-3xl py-8">
				<EmptyState
					icon={UserX}
					title="Профіль тварини не знайдено"
					description="Можливо, тварину було видалено або посилання некоректне."
					action={
						<Button
							type="link"
							to={ROUTES.CLIENT.PETS}
							leftIcon={<ArrowLeft className="h-4 w-4" />}
						>
							До списку улюбленців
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
				fallback="Не вдалося завантажити профіль тварини."
				onRetry={refetch}
				className="mx-auto max-w-3xl"
			/>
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

	const handleBookAppointment = () => {
		useBookingStore.getState().prefillBooking({ petId: pet.id })
		navigate(`${ROUTES.CLIENT.BOOKING}?petId=${encodeURIComponent(pet.id)}`)
	}

	const handleRebookAppointment = (appt) => {
		useBookingStore.getState().prefillBooking({
			service: appt.service || appt.serviceId || null,
			vet: appt.vet || appt.vetId || null,
			petId: pet.id,
			date: getTodayDateString(),
		})
		navigate(ROUTES.CLIENT.BOOKING)
	}

	return (
		<div className="mx-auto max-w-6xl space-y-8">
			<div>
				<Button
					type="link"
					to={ROUTES.CLIENT.PETS}
					variant="ghost"
					size="sm"
					leftIcon={<ArrowLeft className="h-4 w-4" />}
				>
					Мої улюбленці
				</Button>
			</div>

			{/* Hero profile card with permanent species surface pattern (no cursor) */}
			<Card
				padding="md"
				{...themeProps}
				className={cn('species-theme-surface sm:p-7')}
			>
				<div className="space-y-5 rounded-2xl border border-border-subtle/80 bg-surface/92 p-5 shadow-xs backdrop-blur-[2px] sm:p-6">
					<div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
						<div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
							<div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs sm:h-28 sm:w-28">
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

							<div className="min-w-0 space-y-2.5">
								<h1 className="truncate text-2xl font-bold tracking-tight text-ink sm:text-3xl">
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

						<div className="flex shrink-0 flex-wrap items-center gap-2.5">
							<Button
								variant="outline"
								size="sm"
								leftIcon={<Pencil className="h-4 w-4" />}
								onClick={() => setIsEditModalOpen(true)}
							>
								Редагувати
							</Button>
							<Button
								size="sm"
								leftIcon={<CalendarPlus className="h-4 w-4" />}
								onClick={handleBookAppointment}
							>
								Записати на прийом
							</Button>
						</div>
					</div>

					{pet.birthDate ||
					(pet.weight !== null && pet.weight !== undefined) ||
					pet.microchipNumber ? (
						<div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 text-sm sm:grid-cols-3">
							{pet.birthDate ? (
								<div className="flex items-center gap-2.5 rounded-xl bg-subtle/60 px-3.5 py-2.5">
									<CalendarClock
										aria-hidden="true"
										className="h-4 w-4 shrink-0 text-primary"
									/>
									<div className="min-w-0">
										<p className="text-[11px] font-medium text-ink-faint">
											Дата народження
										</p>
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
										className="h-4 w-4 shrink-0 text-primary"
									/>
									<div className="min-w-0">
										<p className="text-[11px] font-medium text-ink-faint">
											Вага
										</p>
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
										className="h-4 w-4 shrink-0 text-primary"
									/>
									<div className="min-w-0">
										<p className="text-[11px] font-medium text-ink-faint">
											Мікрочіп
										</p>
										<p className="truncate font-semibold text-ink tabular-nums">
											{pet.microchipNumber}
										</p>
									</div>
								</div>
							) : null}
						</div>
					) : null}

					{pet.additionalData ? (
						<div className="rounded-xl border border-border-subtle bg-subtle/40 px-4 py-3">
							<p className="text-[11px] font-semibold tracking-wider text-ink-faint uppercase">
								Примітки
							</p>
							<p className="mt-1 text-sm leading-relaxed text-ink-muted">
								{pet.additionalData}
							</p>
						</div>
					) : null}
				</div>
			</Card>

			{/* History grid */}
			<div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
				{/* Appointments history */}
				<section
					aria-labelledby="pet-appointments-heading"
					className="space-y-4"
				>
					<div className="flex items-center justify-between">
						<h2
							id="pet-appointments-heading"
							className="text-xl font-bold tracking-tight text-ink"
						>
							Історія прийомів
						</h2>
						<span className="text-xs font-medium text-ink-muted tabular-nums">
							{appointments.length}
						</span>
					</div>

					{appointments.length === 0 ? (
						<EmptyState
							icon={CalendarClock}
							title="Прийомів ще не було"
							description="Запишіть улюбленця на перший огляд або планову вакцинацію."
							actionLabel="Записати на прийом"
							onAction={handleBookAppointment}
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

									<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
										<span className="inline-flex items-center gap-1.5">
											<User
												aria-hidden="true"
												className="h-3.5 w-3.5 text-ink-faint"
											/>
											{formatVetName(appt.vet)}
										</span>
										<div className="flex items-center gap-2">
											{appt.service?.price !== undefined ? (
												<span className="font-semibold text-ink">
													{formatPrice(appt.service.price, 'грн')}
												</span>
											) : null}
											{appt.status === APPOINTMENT_STATUS.COMPLETED ? (
												<Button
													variant="outline"
													size="sm"
													leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
													onClick={() => handleRebookAppointment(appt)}
												>
													Повторити запис
												</Button>
											) : null}
										</div>
									</div>
								</Card>
							))}
						</div>
					)}
				</section>

				{/* Medical records history */}
				<section
					aria-labelledby="pet-records-heading"
					className="space-y-4"
				>
					<div className="flex items-center justify-between">
						<h2
							id="pet-records-heading"
							className="text-xl font-bold tracking-tight text-ink"
						>
							Медичні протоколи
						</h2>
						<span className="text-xs font-medium text-ink-muted tabular-nums">
							{medicalRecords.length}
						</span>
					</div>

					{medicalRecords.length === 0 ? (
						<EmptyState
							icon={FileHeart}
							title="Протоколів огляду ще немає"
							description="Після завершеного візиту лікар сформує електронну медкартку тут."
						/>
					) : (
						<div className="space-y-3">
							{medicalRecords.map((record) => (
								<Card
									key={record.id}
									padding="md"
									hover
									className="space-y-2.5"
								>
									<div className="flex flex-wrap items-start justify-between gap-2">
										<h3 className="text-sm font-bold text-ink">
											<Link
												to={`${ROUTES.CLIENT.MEDICAL_CARDS}/${encodeURIComponent(record.id)}`}
												className="transition-colors hover:text-primary focus:outline-none focus-visible:underline"
											>
												{record.diagnosis || 'Протокол огляду'}
											</Link>
										</h3>
										<span className="text-xs text-ink-faint tabular-nums">
											{formatDate(record.createdAt)}
										</span>
									</div>

									{record.treatmentPlan ? (
										<p className="text-xs leading-relaxed text-ink-muted line-clamp-2">
											{record.treatmentPlan}
										</p>
									) : null}

									<div className="flex items-center justify-between gap-2 pt-1">
										<span className="text-xs text-ink-muted">
											{formatVetName(record.vet)}
										</span>
										<Button
											type="link"
											to={`${ROUTES.CLIENT.MEDICAL_CARDS}/${encodeURIComponent(record.id)}`}
											size="sm"
											variant="ghost"
											className="text-primary"
										>
											Відкрити картку
										</Button>
									</div>
								</Card>
							))}
						</div>
					)}
				</section>
			</div>

			<PetFormModal
				isOpen={isEditModalOpen}
				onClose={() => setIsEditModalOpen(false)}
				pet={pet}
			/>
		</div>
	)
}

export default PetDetailPage
