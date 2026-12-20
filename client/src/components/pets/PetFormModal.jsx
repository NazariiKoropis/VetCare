// External libraries
import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, ImagePlus, PawPrint, X } from 'lucide-react'

// API & hooks
import { usePetSpecies } from '@hooks/usePetSpecies.js'
import { useCreatePet, useUpdatePet } from '@hooks/usePets.js'

// State & schemas
import { validateFileList } from '@schemas/common.schema.js'
import { createPetSchema, updatePetSchema } from '@schemas/pet.schema.js'

// Constants, config & utils
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_MB } from '@constants/files.js'
import { GENDER_VALUES, PET_GENDER_LABELS } from '@constants/pets.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import Select from '@ui/Select.jsx'
import Textarea from '@ui/Textarea.jsx'

const GENDER_OPTIONS = GENDER_VALUES.map((value) => ({
	value,
	label: PET_GENDER_LABELS[value] || value,
}))

const toDateInputValue = (dateValue) => {
	if (!dateValue) return ''
	if (typeof dateValue === 'string') return dateValue.slice(0, 10)
	if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
		return dateValue.toISOString().slice(0, 10)
	}
	return ''
}

const getDefaultValues = (pet) => ({
	name: pet?.name || '',
	speciesId: pet?.speciesId || pet?.species?.id || '',
	breed: pet?.breed || '',
	gender: pet?.gender || 'MALE',
	birthDate: toDateInputValue(pet?.birthDate),
	weight:
		pet?.weight !== null && pet?.weight !== undefined ? String(pet.weight) : '',
	microchipNumber: pet?.microchipNumber || '',
	additionalData: pet?.additionalData || '',
})

function PetFormBody({
	pet,
	isEdit,
	onClose,
	onSaved,
	createPetMutation,
	updatePetMutation,
}) {
	const photoInputId = useId()
	const previewUrlRef = useRef('')

	const [serverError, setServerError] = useState('')
	const [photoFile, setPhotoFile] = useState(null)
	const [photoError, setPhotoError] = useState('')
	const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')

	const { data: speciesResponse, isPending: isSpeciesPending } = usePetSpecies({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const speciesList = speciesResponse?.data?.petSpecies ?? []
	const speciesOptions = speciesList.map((item) => ({
		value: item.id,
		label: item.name,
	}))

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updatePetSchema : createPetSchema),
		defaultValues: getDefaultValues(pet),
	})

	useEffect(() => {
		return () => {
			if (previewUrlRef.current) {
				URL.revokeObjectURL(previewUrlRef.current)
				previewUrlRef.current = ''
			}
		}
	}, [])

	const revokePreview = () => {
		if (previewUrlRef.current) {
			URL.revokeObjectURL(previewUrlRef.current)
			previewUrlRef.current = ''
		}
	}

	const existingPhotoUrl = getMediaUrl(pet?.photoUrl)
	const displayedPreviewUrl = photoPreviewUrl || existingPhotoUrl

	const handlePhotoChange = (event) => {
		const file = event.target.files?.[0] || null
		if (!file) {
			revokePreview()
			setPhotoFile(null)
			setPhotoError('')
			setPhotoPreviewUrl('')
			return
		}

		const result = validateFileList(file, {
			allowedMimeTypes: IMAGE_MIME_TYPES,
			maxSizeMb: MAX_IMAGE_SIZE_MB,
			maxFiles: 1,
		})

		if (!result.isValid) {
			setPhotoError(result.error || 'Некоректний файл фото')
			event.target.value = ''
			return
		}

		revokePreview()
		const nextUrl = URL.createObjectURL(file)
		previewUrlRef.current = nextUrl
		setPhotoError('')
		setPhotoFile(file)
		setPhotoPreviewUrl(nextUrl)
	}

	const handleClearSelectedPhoto = () => {
		revokePreview()
		setPhotoFile(null)
		setPhotoError('')
		setPhotoPreviewUrl('')
	}

	const onSubmit = async (values) => {
		setServerError('')

		const payload = {
			name: values.name,
			speciesId: values.speciesId,
			gender: values.gender,
			breed: values.breed || null,
			birthDate: values.birthDate || null,
			weight:
				values.weight !== null && values.weight !== undefined
					? values.weight
					: null,
			microchipNumber: values.microchipNumber || null,
			additionalData: values.additionalData || null,
		}

		try {
			const response = isEdit
				? await updatePetMutation.mutateAsync({
						id: pet.id,
						payload,
						photo: photoFile,
					})
				: await createPetMutation.mutateAsync({
						payload,
						photo: photoFile,
					})

			toast.success(
				response?.message ||
					(isEdit ? 'Профіль тварини оновлено' : 'Улюбленця успішно додано')
			)
			onSaved?.(response?.data?.pet)
			onClose?.()
		} catch (error) {
			applyServerFieldErrors(error, setError)
			setServerError(
				getErrorMessage(
					error,
					isEdit
						? 'Не вдалося оновити профіль тварини.'
						: 'Не вдалося додати улюбленця.'
				)
			)
		}
	}

	return (
		<form
			id="pet-form-modal"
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

			{/* Photo upload */}
			<div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-subtle/60 p-4 sm:flex-row sm:items-center">
				<div className="h-18 w-18 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface">
					{displayedPreviewUrl ? (
						<img
							src={displayedPreviewUrl}
							alt="Попередній перегляд фото тварини"
							className="h-full w-full object-cover"
						/>
					) : (
						<span className="flex h-full w-full items-center justify-center text-ink-faint">
							<PawPrint
								aria-hidden="true"
								className="h-7 w-7"
							/>
						</span>
					)}
				</div>

				<div className="min-w-0 flex-1 space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<label
							htmlFor={photoInputId}
							className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-ink transition hover:border-border-strong hover:bg-subtle"
						>
							<ImagePlus
								aria-hidden="true"
								className="h-4 w-4 text-primary"
							/>
							<span>{photoFile ? 'Змінити фото' : 'Завантажити фото'}</span>
						</label>
						<input
							id={photoInputId}
							type="file"
							accept={IMAGE_MIME_TYPES.join(',')}
							onChange={handlePhotoChange}
							className="sr-only"
						/>

						{photoFile ? (
							<Button
								size="sm"
								variant="ghost"
								leftIcon={<X className="h-3.5 w-3.5" />}
								onClick={handleClearSelectedPhoto}
							>
								Прибрати вибране
							</Button>
						) : null}
					</div>

					<p className="text-xs text-ink-muted">
						JPG, PNG або WebP до {MAX_IMAGE_SIZE_MB} МБ
						{photoFile ? ` · ${photoFile.name}` : ''}
					</p>
					{photoError ? (
						<p
							role="alert"
							className="text-xs font-medium text-danger"
						>
							{photoError}
						</p>
					) : null}
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Кличка"
					placeholder="Наприклад: Міло"
					required
					error={errors.name?.message}
					{...register('name')}
				/>

				<Select
					label="Вид тварини"
					placeholder={
						isSpeciesPending ? 'Завантаження видів...' : 'Оберіть вид'
					}
					placeholderDisabled
					disabled={isSpeciesPending}
					options={speciesOptions}
					required
					error={errors.speciesId?.message}
					{...register('speciesId')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Порода"
					placeholder="Опціонально"
					error={errors.breed?.message}
					{...register('breed')}
				/>

				<Select
					label="Стать"
					options={GENDER_OPTIONS}
					required
					error={errors.gender?.message}
					{...register('gender')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<Input
					label="Дата народження"
					type="date"
					error={errors.birthDate?.message}
					{...register('birthDate')}
				/>

				<Input
					label="Вага (кг)"
					type="number"
					step="0.1"
					min="0.1"
					placeholder="4.5"
					error={errors.weight?.message}
					{...register('weight')}
				/>

				<Input
					label="Мікрочіп"
					placeholder="Опціонально"
					error={errors.microchipNumber?.message}
					{...register('microchipNumber')}
				/>
			</div>

			<Textarea
				label="Додаткова інформація"
				rows={3}
				placeholder="Алергії, особливості харчування або поведінки..."
				error={errors.additionalData?.message}
				{...register('additionalData')}
			/>
		</form>
	)
}

function PetFormModal({ isOpen, onClose, pet = null, onSaved }) {
	const isEdit = Boolean(pet?.id)
	const createPetMutation = useCreatePet()
	const updatePetMutation = useUpdatePet()
	const isSaving = createPetMutation.isPending || updatePetMutation.isPending

	const handleSafeClose = () => {
		if (!isSaving) {
			onClose?.()
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title={isEdit ? 'Редагування улюбленця' : 'Додати улюбленця'}
			description="Заповніть основну інформацію про тварину для картки пацієнта та запису до лікаря."
			size="lg"
			closeOnBackdrop={!isSaving}
			closeOnEscape={!isSaving}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={isSaving}
					>
						Скасувати
					</Button>
					<Button
						type="submit"
						form="pet-form-modal"
						loading={isSaving}
					>
						{isEdit ? 'Зберегти зміни' : 'Додати тварину'}
					</Button>
				</>
			}
		>
			{isOpen ? (
				<PetFormBody
					key={pet?.id || 'create-pet'}
					pet={pet}
					isEdit={isEdit}
					onClose={onClose}
					onSaved={onSaved}
					createPetMutation={createPetMutation}
					updatePetMutation={updatePetMutation}
				/>
			) : null}
		</Modal>
	)
}

export default PetFormModal
