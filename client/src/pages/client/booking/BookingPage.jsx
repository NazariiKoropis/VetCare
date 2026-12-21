// External libraries
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
	AlertTriangle,
	ArrowLeft,
	ArrowRight,
	Check,
	CheckCircle2,
} from 'lucide-react'

// API & hooks
import { queryKeys } from '@hooks/query-keys.js'
import { useCreateAppointment } from '@hooks/useAppointments.js'
import { useMyPets } from '@hooks/usePets.js'
import { useService } from '@hooks/useServices.js'
import { useVet } from '@hooks/useVets.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getTodayDateString } from '@utils/date.js'
import { formatVetName } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ConfirmStep from '@pages/client/booking/sections/ConfirmStep.jsx'
import DateSlotStep from '@pages/client/booking/sections/DateSlotStep.jsx'
import PetStep from '@pages/client/booking/sections/PetStep.jsx'
import ServiceStep from '@pages/client/booking/sections/ServiceStep.jsx'
import VetStep from '@pages/client/booking/sections/VetStep.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const STEPS = [
	{ id: 1, label: 'Послуга' },
	{ id: 2, label: 'Лікар' },
	{ id: 3, label: 'Дата й час' },
	{ id: 4, label: 'Улюбленець' },
	{ id: 5, label: 'Підтвердження' },
]

const doesVetOfferService = (vetEntity, targetServiceId) => {
	if (!targetServiceId || !Array.isArray(vetEntity?.services)) return false
	return vetEntity.services.some(
		(item) =>
			item?.serviceId === targetServiceId ||
			item?.service?.id === targetServiceId ||
			item?.id === targetServiceId
	)
}

function BookingPage() {
	const navigate = useNavigate()
	const queryClient = useQueryClient()
	const [searchParams] = useSearchParams()

	const serviceId = useBookingStore((state) => state.serviceId)
	const service = useBookingStore((state) => state.service)
	const vetId = useBookingStore((state) => state.vetId)
	const vet = useBookingStore((state) => state.vet)
	const date = useBookingStore((state) => state.date)
	const slot = useBookingStore((state) => state.slot)
	const petId = useBookingStore((state) => state.petId)
	const notes = useBookingStore((state) => state.notes)

	const setService = useBookingStore((state) => state.setService)
	const setVet = useBookingStore((state) => state.setVet)
	const setDate = useBookingStore((state) => state.setDate)
	const setSlot = useBookingStore((state) => state.setSlot)
	const setPetId = useBookingStore((state) => state.setPetId)
	const setNotes = useBookingStore((state) => state.setNotes)
	const prefillBooking = useBookingStore((state) => state.prefillBooking)
	const resetBooking = useBookingStore((state) => state.resetBooking)

	const [step, setStep] = useState(() => {
		const urlServiceId = searchParams.get('serviceId')
		const urlVetId = searchParams.get('vetId')
		const current = useBookingStore.getState()
		const hasInitialService = Boolean(urlServiceId || current.serviceId)
		const hasInitialVet = Boolean(urlVetId || current.vetId)

		if (hasInitialService && hasInitialVet) return 3
		if (hasInitialService) return 2
		return 1
	})
	const [submitError, setSubmitError] = useState('')
	const [isSlotConflict, setIsSlotConflict] = useState(false)

	// Hydrate URL query params once on mount
	useEffect(() => {
		const urlServiceId = searchParams.get('serviceId') || ''
		const urlVetId = searchParams.get('vetId') || ''
		const urlPetId = searchParams.get('petId') || ''
		const urlDate = searchParams.get('date') || ''

		if (urlServiceId || urlVetId || urlPetId || urlDate) {
			const current = useBookingStore.getState()
			prefillBooking({
				service:
					urlServiceId && urlServiceId === current.serviceId && current.service
						? current.service
						: urlServiceId || current.service || current.serviceId,
				vet:
					urlVetId && urlVetId === current.vetId && current.vet
						? current.vet
						: urlVetId || current.vet || current.vetId,
				date: urlDate || current.date || getTodayDateString(),
				petId: urlPetId || current.petId,
			})
		} else if (!useBookingStore.getState().date) {
			setDate(getTodayDateString())
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	// Hydrate full service/vet objects (including vet.services) when missing
	const hasStoreVetServices = Array.isArray(vet?.services)
	const {
		data: serviceDetailResponse,
		isError: isServiceDetailError,
	} = useService(serviceId, {
		enabled: Boolean(serviceId) && !service,
	})
	const {
		data: vetDetailResponse,
		isError: isVetDetailError,
	} = useVet(vetId, {
		enabled: Boolean(vetId) && !hasStoreVetServices,
	})

	useEffect(() => {
		const fetched = serviceDetailResponse?.data?.service
		if (fetched && fetched.id === serviceId && !service) {
			setService(fetched)
		}
	}, [serviceDetailResponse, serviceId, service, setService])

	useEffect(() => {
		const fetched = vetDetailResponse?.data?.vet
		const fetchedId = fetched?.userId || fetched?.id
		if (fetched && fetchedId === vetId && !hasStoreVetServices) {
			setVet(fetched)
		}
	}, [vetDetailResponse, vetId, hasStoreVetServices, setVet])

	// Resolved entities & async prefill compatibility checks
	const resolvedService = service || serviceDetailResponse?.data?.service || null
	const resolvedVet = hasStoreVetServices
		? vet
		: vetDetailResponse?.data?.vet || vet || null

	const hasHydratedVetServices = Array.isArray(resolvedVet?.services)
	const isInvalidServicePrefill = Boolean(
		serviceId && !service && isServiceDetailError
	)
	const isInvalidVetPrefill = Boolean(
		vetId && !hasStoreVetServices && isVetDetailError
	)
	const isIncompatibleVetService = Boolean(
		serviceId &&
			vetId &&
			hasHydratedVetServices &&
			!doesVetOfferService(resolvedVet, serviceId)
	)
	const isVetSelectionValid =
		Boolean(vetId) &&
		hasHydratedVetServices &&
		!isInvalidVetPrefill &&
		!isIncompatibleVetService

	const { data: petsResponse } = useMyPets({ page: 1, limit: 50 })
	const selectedPet = (petsResponse?.data?.pets ?? []).find(
		(item) => item.id === petId
	)

	const createAppointmentMutation = useCreateAppointment()

	const canProceedFromStep = (stepNumber) => {
		switch (stepNumber) {
			case 1:
				return Boolean(serviceId) && !isInvalidServicePrefill
			case 2:
				return isVetSelectionValid
			case 3:
				return Boolean(date && slot?.startTime)
			case 4:
				return Boolean(petId)
			case 5:
				return Boolean(
					serviceId &&
						!isInvalidServicePrefill &&
						isVetSelectionValid &&
						date &&
						slot?.startTime &&
						petId
				)
			default:
				return false
		}
	}

	const isStepReachable = (targetStep) => {
		if (targetStep === 1) return true
		for (let s = 1; s < targetStep; s += 1) {
			if (!canProceedFromStep(s)) return false
		}
		return true
	}

	const getHighestReachableStep = () => {
		let highest = 1
		for (let s = 2; s <= STEPS.length; s += 1) {
			if (isStepReachable(s)) {
				highest = s
			} else {
				break
			}
		}
		return highest
	}

	const activeStep = isStepReachable(step)
		? step
		: Math.min(step, getHighestReachableStep())

	const handleServiceSelect = (nextService) => {
		setService(nextService)
		if (
			vetId &&
			hasHydratedVetServices &&
			!doesVetOfferService(resolvedVet, nextService.id)
		) {
			setVet('')
		}
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleVetSelect = (nextVet) => {
		setVet(nextVet)
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleResetIncompatibleVet = () => {
		setVet('')
		setStep(2)
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleResetInvalidService = () => {
		setService('')
		setStep(1)
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleDateChange = (nextDate) => {
		setDate(nextDate)
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleSlotSelect = (nextSlot) => {
		setSlot(nextSlot)
		setSubmitError('')
		setIsSlotConflict(false)
	}

	const handleNext = () => {
		if (!canProceedFromStep(activeStep)) return
		setStep(Math.min(STEPS.length, activeStep + 1))
	}

	const handleBack = () => {
		setStep(Math.max(1, activeStep - 1))
	}

	const handleSubmit = async () => {
		if (!canProceedFromStep(5)) return

		setSubmitError('')
		setIsSlotConflict(false)

		try {
			const response = await createAppointmentMutation.mutateAsync({
				petId,
				vetId,
				serviceId,
				date,
				startTime: slot.startTime,
				notes: notes.trim() || null,
			})

			toast.success(response?.message || 'Запис успішно створено!')
			resetBooking()
			navigate(ROUTES.CLIENT.APPOINTMENTS)
		} catch (error) {
			const status = error?.response?.status
			const message = getErrorMessage(
				error,
				'Не вдалося створити запис. Спробуйте ще раз.'
			)
			setSubmitError(message)

			if (status === 409) {
				setIsSlotConflict(true)
				setSlot(null)
				await queryClient.invalidateQueries({
					queryKey: queryKeys.appointments.slots(),
				})
				toast.error('Цей час уже зайнятий. Будь ласка, оберіть інший слот.')
			} else {
				toast.error(message)
			}
		}
	}

	return (
		<div className="mx-auto max-w-5xl space-y-6">
			{/* Header */}
			<div className="space-y-1.5">
				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Запис на прийом
				</h1>
				<p className="text-sm text-ink-muted">
					Оберіть послугу, ветеринара, вільний 15-хвилинний слот та улюбленця.
				</p>
			</div>

			{/* Prefill compatibility / hydration alerts */}
			{isInvalidServicePrefill ? (
				<div
					role="alert"
					className="flex flex-col gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3.5 text-sm text-danger sm:flex-row sm:items-center sm:justify-between"
				>
					<div className="flex items-start gap-2.5">
						<AlertTriangle
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0"
						/>
						<span>
							Обрану за посиланням послугу не знайдено або вона більше недоступна.
							Оберіть актуальну послугу зі списку.
						</span>
					</div>
					<Button
						size="sm"
						variant="outline"
						onClick={handleResetInvalidService}
						className="shrink-0"
					>
						Очистити вибір
					</Button>
				</div>
			) : null}

			{isIncompatibleVetService || isInvalidVetPrefill ? (
				<div
					role="alert"
					className="flex flex-col gap-3 rounded-2xl border border-accent/35 bg-accent-soft px-4 py-3.5 text-sm text-ink sm:flex-row sm:items-center sm:justify-between"
				>
					<div className="flex items-start gap-2.5">
						<AlertTriangle
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-accent"
						/>
						<span>
							{isInvalidVetPrefill
								? 'Обраного за посиланням лікаря не знайдено. Будь ласка, оберіть доступного спеціаліста.'
								: `Лікар ${formatVetName(resolvedVet)} не надає послугу${
										resolvedService?.title ? ` «${resolvedService.title}»` : ''
									}. Оберіть іншого спеціаліста або змініть послугу.`}
						</span>
					</div>
					<Button
						size="sm"
						variant="outline"
						onClick={handleResetIncompatibleVet}
						className="shrink-0"
					>
						Обрати іншого лікаря
					</Button>
				</div>
			) : null}

			{/* Stepper */}
			<nav
				aria-label="Кроки запису на прийом"
				className="flex items-center gap-2 overflow-x-auto pb-1"
			>
				{STEPS.map((item) => {
					const isCurrent = activeStep === item.id
					const isCompleted = activeStep > item.id && canProceedFromStep(item.id)
					const reachable = isStepReachable(item.id)

					return (
						<button
							key={item.id}
							type="button"
							disabled={!reachable}
							onClick={() => reachable && setStep(item.id)}
							aria-current={isCurrent ? 'step' : undefined}
							className={cn(
								'flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:text-sm',
								isCurrent
									? 'border-primary bg-primary text-primary-foreground shadow-xs'
									: isCompleted
										? 'cursor-pointer border-primary/30 bg-primary-soft text-primary hover:bg-primary-soft/80'
										: reachable
											? 'cursor-pointer border-border-subtle bg-surface text-ink-muted hover:text-ink'
											: 'cursor-not-allowed border-border-subtle bg-subtle/50 text-ink-faint opacity-70'
							)}
						>
							<span
								className={cn(
									'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold tabular-nums',
									isCurrent
										? 'bg-primary-foreground/20 text-primary-foreground'
										: isCompleted
											? 'bg-primary text-primary-foreground'
											: 'bg-subtle text-ink-muted'
								)}
							>
								{isCompleted ? (
									<Check
										aria-hidden="true"
										className="h-3 w-3"
									/>
								) : (
									item.id
								)}
							</span>
							<span>{item.label}</span>
						</button>
					)
				})}
			</nav>

			{/* Step content */}
			<Card padding="lg">
				{activeStep === 1 ? (
					<ServiceStep
						selectedServiceId={isInvalidServicePrefill ? '' : serviceId}
						onSelect={handleServiceSelect}
					/>
				) : null}

				{activeStep === 2 ? (
					<VetStep
						serviceId={serviceId}
						serviceTitle={resolvedService?.title}
						selectedVetId={
							isIncompatibleVetService || isInvalidVetPrefill ? '' : vetId
						}
						onSelect={handleVetSelect}
					/>
				) : null}

				{activeStep === 3 ? (
					<DateSlotStep
						vetId={vetId}
						serviceId={serviceId}
						selectedDate={date}
						selectedSlot={slot}
						onDateChange={handleDateChange}
						onSlotSelect={handleSlotSelect}
					/>
				) : null}

				{activeStep === 4 ? (
					<PetStep
						selectedPetId={petId}
						onSelect={setPetId}
					/>
				) : null}

				{activeStep === 5 ? (
					<ConfirmStep
						service={resolvedService}
						vet={resolvedVet}
						date={date}
						slot={slot}
						pet={selectedPet}
						notes={notes}
						onNotesChange={setNotes}
						submitError={submitError}
						isSlotConflict={isSlotConflict}
						onGoToSlots={() => setStep(3)}
					/>
				) : null}

				{/* Navigation footer */}
				<div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
					<Button
						variant="outline"
						leftIcon={<ArrowLeft className="h-4 w-4" />}
						onClick={handleBack}
						disabled={activeStep === 1 || createAppointmentMutation.isPending}
					>
						Назад
					</Button>

					{activeStep < STEPS.length ? (
						<Button
							rightIcon={<ArrowRight className="h-4 w-4" />}
							onClick={handleNext}
							disabled={!canProceedFromStep(activeStep)}
						>
							Далі
						</Button>
					) : (
						<Button
							leftIcon={<CheckCircle2 className="h-4 w-4" />}
							onClick={handleSubmit}
							loading={createAppointmentMutation.isPending}
							disabled={!canProceedFromStep(5)}
						>
							Підтвердити запис
						</Button>
					)}
				</div>
			</Card>
		</div>
	)
}

export default BookingPage