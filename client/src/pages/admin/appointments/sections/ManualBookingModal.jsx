// External libraries
import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { AlertCircle, ClipboardList, Clock, PawPrint, Stethoscope } from 'lucide-react'

// API & hooks
import { queryKeys } from '@hooks/query-keys.js'
import {
	useAvailableSlots,
	useCreateAppointment,
} from '@hooks/useAppointments.js'
import { usePets } from '@hooks/usePets.js'
import { useServices } from '@hooks/useServices.js'
import { useVets } from '@hooks/useVets.js'

// State & schemas
import { createAppointmentSchema } from '@schemas/appointment.schema.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getTodayDateString } from '@utils/date.js'
import {
	formatDuration,
	formatFullName,
	formatPrice,
	formatVetName,
} from '@utils/formatters.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import SearchableSelect from '@ui/SearchableSelect.jsx'
import Textarea from '@ui/Textarea.jsx'

function ManualBookingBody({ onClose, createMutation }) {
	const queryClient = useQueryClient()
	const todayStr = useMemo(() => getTodayDateString(), [])
	const [serverError, setServerError] = useState('')

	const [petSearch, setPetSearch] = useState('')
	const [serviceSearch, setServiceSearch] = useState('')
	const [vetSearch, setVetSearch] = useState('')

	const {
		register,
		handleSubmit,
		control,
		setValue,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(createAppointmentSchema),
		defaultValues: {
			petId: '',
			serviceId: '',
			vetId: '',
			date: todayStr,
			startTime: '',
			notes: '',
		},
	})

	const selectedPetId = useWatch({ control, name: 'petId' })
	const selectedServiceId = useWatch({ control, name: 'serviceId' })
	const selectedVetId = useWatch({ control, name: 'vetId' })
	const selectedDate = useWatch({ control, name: 'date' })
	const selectedStartTime = useWatch({ control, name: 'startTime' })

	const {
		data: petsResponse,
		isPending: isPetsPending,
		isFetching: isPetsFetching,
	} = usePets({
		page: 1,
		limit: 50,
		search: petSearch || undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const {
		data: servicesResponse,
		isPending: isServicesPending,
		isFetching: isServicesFetching,
	} = useServices({
		page: 1,
		limit: 50,
		search: serviceSearch || undefined,
		sortBy: 'title',
		sortOrder: 'asc',
	})

	const {
		data: vetsResponse,
		isPending: isVetsPending,
		isFetching: isVetsFetching,
	} = useVets(
		{
			page: 1,
			limit: 50,
			search: vetSearch || undefined,
			serviceId: selectedServiceId || undefined,
		},
		{ enabled: Boolean(selectedServiceId) }
	)

	const {
		data: slotsResponse,
		isPending: isSlotsPending,
		refetch: refetchSlots,
	} = useAvailableSlots(
		{
			vetId: selectedVetId,
			serviceId: selectedServiceId,
			date: selectedDate,
		},
		{
			enabled: Boolean(selectedVetId && selectedServiceId && selectedDate),
		}
	)

	const petOptions = (petsResponse?.data?.pets ?? []).map((pet) => ({
		value: pet.id,
		label: pet.name,
		subtitle: `${pet.species?.name || 'Тварина'} · ${formatFullName(pet.owner)}`,
	}))

	const serviceOptions = (servicesResponse?.data?.services ?? []).map((srv) => ({
		value: srv.id,
		label: srv.title,
		subtitle: `${formatDuration(srv.durationMinutes)} · ${formatPrice(srv.price, 'грн')}`,
	}))

	const vetOptions = (vetsResponse?.data?.vets ?? []).map((vet) => ({
		value: vet.userId || vet.id,
		label: formatVetName(vet),
		subtitle: vet.specialization,
	}))

	const slots = slotsResponse?.data?.slots ?? []

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = await createMutation.mutateAsync({
				petId: values.petId,
				serviceId: values.serviceId,
				vetId: values.vetId,
				date: values.date,
				startTime: values.startTime,
				notes: values.notes || null,
			})
			toast.success(response?.message || 'Запис успішно створено!')
			onClose?.()
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			const message = getErrorMessage(
				submitError,
				'Не вдалося створити запис.'
			)
			setServerError(message)
			if (submitError?.response?.status === 409) {
				setValue('startTime', '')
				await queryClient.invalidateQueries({
					queryKey: queryKeys.appointments.slots(),
				})
				refetchSlots()
			}
		}
	}

	return (
		<form
			id="admin-manual-booking-form"
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="space-y-4"
		>
			{serverError ? (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger"
				>
					<AlertCircle
						aria-hidden="true"
						className="mt-0.5 h-4 w-4 shrink-0"
					/>
					<span>{serverError}</span>
				</div>
			) : null}

			<SearchableSelect
				label="Тварина (і власник)"
				required
				icon={PawPrint}
				isLoading={isPetsPending}
				isFetching={isPetsFetching}
				onSearchChange={setPetSearch}
				placeholder="Оберіть тварину"
				searchPlaceholder="Пошук за кличкою або власником..."
				options={petOptions}
				value={selectedPetId}
				onChange={(nextPetId) =>
					setValue('petId', nextPetId, { shouldValidate: true })
				}
				error={errors.petId?.message}
			/>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<SearchableSelect
					label="Послуга"
					required
					icon={ClipboardList}
					isLoading={isServicesPending}
					isFetching={isServicesFetching}
					onSearchChange={setServiceSearch}
					placeholder="Оберіть послугу"
					searchPlaceholder="Пошук послуги за назвою..."
					options={serviceOptions}
					value={selectedServiceId}
					onChange={(nextServiceId) => {
						setValue('serviceId', nextServiceId, { shouldValidate: true })
						setValue('vetId', '')
						setValue('startTime', '')
					}}
					error={errors.serviceId?.message}
				/>

				<SearchableSelect
					label="Ветеринар"
					required
					icon={Stethoscope}
					isLoading={isVetsPending}
					isFetching={isVetsFetching}
					onSearchChange={setVetSearch}
					disabled={!selectedServiceId}
					placeholder={
						!selectedServiceId ? 'Спершу оберіть послугу' : 'Оберіть лікаря'
					}
					searchPlaceholder="Пошук лікаря за імʼям або спеціалізацією..."
					options={vetOptions}
					value={selectedVetId}
					onChange={(nextVetId) => {
						setValue('vetId', nextVetId, { shouldValidate: true })
						setValue('startTime', '')
					}}
					error={errors.vetId?.message}
				/>
			</div>

			<div className="max-w-xs">
				<Input
					label="Дата прийому"
					type="date"
					required
					min={todayStr}
					error={errors.date?.message}
					{...register('date', {
						onChange: () => {
							setValue('startTime', '')
						},
					})}
				/>
			</div>

			{/* Slots selector */}
			<div className="space-y-2">
				<span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
					<Clock
						aria-hidden="true"
						className="h-4 w-4 text-primary"
					/>
					Вільний 15-хвилинний слот <span className="text-accent">*</span>
				</span>

				{!selectedServiceId || !selectedVetId || !selectedDate ? (
					<p className="text-xs text-ink-muted">
						Оберіть послугу, лікаря та дату, щоб побачити доступні години.
					</p>
				) : isSlotsPending ? (
					<div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
						{['s1', 's2', 's3', 's4', 's5', 's6'].map((key) => (
							<div
								key={key}
								className="h-9 animate-pulse rounded-lg bg-subtle"
							/>
						))}
					</div>
				) : slots.length === 0 ? (
					<p className="rounded-xl border border-border-subtle bg-subtle/50 px-3 py-2.5 text-xs text-ink-muted">
						На обрану дату вільних слотів немає.
					</p>
				) : (
					<div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
						{slots.map((slot) => {
							const isSelected = selectedStartTime === slot.startTime
							return (
								<button
									key={slot.startTime}
									type="button"
									onClick={() =>
										setValue('startTime', slot.startTime, {
											shouldValidate: true,
										})
									}
									className={cn(
										'h-9 cursor-pointer rounded-lg border text-xs font-semibold transition tabular-nums',
										isSelected
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-border-subtle bg-surface text-ink hover:border-primary/60 hover:bg-primary-soft/50'
									)}
								>
									{slot.startTime}
								</button>
							)
						})}
					</div>
				)}

				{errors.startTime?.message ? (
					<p
						role="alert"
						className="text-xs font-medium text-danger"
					>
						{errors.startTime.message}
					</p>
				) : null}
			</div>

			<Textarea
				label="Примітки (опціонально)"
				rows={2}
				placeholder="Коментар адміністратора або скарги клієнта..."
				error={errors.notes?.message}
				{...register('notes')}
			/>
		</form>
	)
}

function ManualBookingModal({ isOpen, onClose }) {
	const createMutation = useCreateAppointment()

	const handleSafeClose = () => {
		if (!createMutation.isPending) onClose?.()
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title="Створити запис вручну"
			description="Запис, створений адміністратором, одразу отримує статус «Підтверджено»."
			size="lg"
			closeOnBackdrop={!createMutation.isPending}
			closeOnEscape={!createMutation.isPending}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={createMutation.isPending}
					>
						Скасувати
					</Button>
					<Button
						type="submit"
						form="admin-manual-booking-form"
						loading={createMutation.isPending}
					>
						Створити запис
					</Button>
				</>
			}
		>
			{isOpen ? (
				<ManualBookingBody
					onClose={onClose}
					createMutation={createMutation}
				/>
			) : null}
		</Modal>
	)
}

export default ManualBookingModal
