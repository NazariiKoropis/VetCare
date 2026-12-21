// External libraries
import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, ClipboardList, ImagePlus, Tags, User, X } from 'lucide-react'

// API & hooks
import { useServices } from '@hooks/useServices.js'
import { useTags } from '@hooks/useTags.js'
import { useCreateVet, useUpdateVet } from '@hooks/useVets.js'

// State & schemas
import { validateFileList } from '@schemas/common.schema.js'
import { createVetSchema, updateVetSchema } from '@schemas/vet.schema.js'

// Constants, config & utils
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_MB } from '@constants/files.js'
import { HUMAN_GENDER_OPTIONS } from '@constants/pets.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import MultiSelect from '@ui/MultiSelect.jsx'
import Select from '@ui/Select.jsx'
import Textarea from '@ui/Textarea.jsx'

const toDateInput = (value) => {
	if (!value) return ''
	if (typeof value === 'string') return value.slice(0, 10)
	return ''
}

const extractTagIds = (tags) =>
	(Array.isArray(tags) ? tags : [])
		.map((item) => item?.tagId || item?.tag?.id || item?.id)
		.filter(Boolean)

const extractServiceIds = (services) =>
	(Array.isArray(services) ? services : [])
		.map((item) => item?.serviceId || item?.service?.id || item?.id)
		.filter(Boolean)

function VetFormBody({ vet, isEdit, onClose, createMutation, updateMutation }) {
	const photoInputId = useId()
	const previewRef = useRef('')

	const [serverError, setServerError] = useState('')
	const [photoFile, setPhotoFile] = useState(null)
	const [photoError, setPhotoError] = useState('')
	const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
	const [selectedTagIds, setSelectedTagIds] = useState(() =>
		extractTagIds(vet?.tags)
	)
	const [selectedServiceIds, setSelectedServiceIds] = useState(() =>
		extractServiceIds(vet?.services)
	)
	const [tagSearch, setTagSearch] = useState('')
	const [serviceSearch, setServiceSearch] = useState('')

	const {
		data: tagsResponse,
		isPending: isTagsPending,
		isFetching: isTagsFetching,
	} = useTags({
		page: 1,
		limit: 100,
		search: tagSearch || undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const {
		data: servicesResponse,
		isPending: isServicesPending,
		isFetching: isServicesFetching,
	} = useServices({
		page: 1,
		limit: 100,
		search: serviceSearch || undefined,
		sortBy: 'title',
		sortOrder: 'asc',
	})

	const tagOptions = tagsResponse?.data?.tags ?? []
	const serviceOptions = (servicesResponse?.data?.services ?? []).map((s) => ({
		id: s.id,
		name: s.title,
		color: typeof s.category === 'object' ? s.category?.color : undefined,
	}))

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updateVetSchema : createVetSchema),
		defaultValues: {
			...(isEdit ? {} : { email: '', password: '' }),
			firstName: vet?.user?.firstName || '',
			lastName: vet?.user?.lastName || '',
			phone: vet?.user?.phone || '',
			gender: vet?.user?.gender || '',
			birthDate: toDateInput(vet?.user?.birthDate),
			specialization: vet?.specialization || '',
			hireDate: toDateInput(vet?.hireDate),
			bio: vet?.bio || '',
		},
	})

	useEffect(() => {
		return () => {
			if (previewRef.current) {
				URL.revokeObjectURL(previewRef.current)
				previewRef.current = ''
			}
		}
	}, [])

	const revokePreview = () => {
		if (previewRef.current) {
			URL.revokeObjectURL(previewRef.current)
			previewRef.current = ''
		}
	}

	const existingPhotoUrl = getMediaUrl(vet?.photoUrl)
	const displayedPhotoUrl = photoPreviewUrl || existingPhotoUrl

	const handlePhotoChange = (event) => {
		const file = event.target.files?.[0] || null
		if (!file) return

		const result = validateFileList(file, {
			allowedMimeTypes: IMAGE_MIME_TYPES,
			maxSizeMb: MAX_IMAGE_SIZE_MB,
			maxFiles: 1,
		})

		if (!result.isValid) {
			setPhotoError(result.error || 'Некоректний файл фото.')
			event.target.value = ''
			return
		}

		revokePreview()
		const url = URL.createObjectURL(file)
		previewRef.current = url
		setPhotoError('')
		setPhotoFile(file)
		setPhotoPreviewUrl(url)
	}

	const onSubmit = async (values) => {
		setServerError('')

		const payload = {
			...values,
			gender: values.gender || null,
			birthDate: values.birthDate || null,
			hireDate: values.hireDate || null,
			bio: values.bio || null,
			tagIds: selectedTagIds,
			serviceIds: selectedServiceIds,
		}

		try {
			const vetId = vet?.userId || vet?.id
			const response = isEdit
				? await updateMutation.mutateAsync({
						id: vetId,
						payload,
						photo: photoFile,
					})
				: await createMutation.mutateAsync({
						payload,
						photo: photoFile,
					})
			toast.success(
				response?.message ||
					(isEdit ? 'Профіль лікаря оновлено' : 'Ветеринара створено')
			)
			onClose?.()
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			setServerError(
				getErrorMessage(submitError, 'Не вдалося зберегти профіль лікаря.')
			)
		}
	}

	return (
		<form
			id="admin-vet-form"
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="space-y-4"
		>
			{serverError ? (
				<div
					role="alert"
					className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
				>
					<AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
					<span>{serverError}</span>
				</div>
			) : null}

			{/* Photo upload */}
			<div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-subtle/50 p-3.5 sm:flex-row sm:items-center">
				<div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-surface">
					{displayedPhotoUrl ? (
						<img
							src={displayedPhotoUrl}
							alt="Фото лікаря"
							className="h-full w-full object-cover"
						/>
					) : (
						<User className="h-7 w-7 text-ink-faint" />
					)}
				</div>

				<div className="space-y-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<label
							htmlFor={photoInputId}
							className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-subtle"
						>
							<ImagePlus className="h-4 w-4 text-primary" />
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
								onClick={() => {
									revokePreview()
									setPhotoFile(null)
									setPhotoPreviewUrl('')
								}}
							>
								Прибрати
							</Button>
						) : null}
					</div>
					<p className="text-xs text-ink-muted">
						JPG, PNG або WebP до {MAX_IMAGE_SIZE_MB} МБ
					</p>
					{photoError ? (
						<p role="alert" className="text-xs font-medium text-danger">
							{photoError}
						</p>
					) : null}
				</div>
			</div>

			{!isEdit ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input
						label="Email"
						type="email"
						required
						error={errors.email?.message}
						{...register('email')}
					/>
					<Input
						label="Тимчасовий пароль"
						type="password"
						required
						error={errors.password?.message}
						{...register('password')}
					/>
				</div>
			) : null}

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Імʼя"
					required
					error={errors.firstName?.message}
					{...register('firstName')}
				/>
				<Input
					label="Прізвище"
					required
					error={errors.lastName?.message}
					{...register('lastName')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<Input
					label="Телефон"
					required
					placeholder="+380671234567"
					error={errors.phone?.message}
					{...register('phone')}
				/>
				<Select
					label="Стать"
					placeholder="Не вказано"
					options={HUMAN_GENDER_OPTIONS}
					error={errors.gender?.message}
					{...register('gender')}
				/>
				<Input
					label="Дата народження"
					type="date"
					error={errors.birthDate?.message}
					{...register('birthDate')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Спеціалізація"
					required
					error={errors.specialization?.message}
					{...register('specialization')}
				/>
				<Input
					label="Дата початку роботи"
					type="date"
					error={errors.hireDate?.message}
					{...register('hireDate')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div className="space-y-1.5">
					<span className="text-sm font-medium text-ink">Теги спеціалізацій</span>
					<MultiSelect
						options={tagOptions}
						selectedIds={selectedTagIds}
						onChange={setSelectedTagIds}
						onSearchChange={setTagSearch}
						isLoading={isTagsPending}
						isFetching={isTagsFetching}
						icon={Tags}
						placeholder="Обрати теги"
						selectedLabel={(count) => `Теги (${count})`}
						searchPlaceholder="Пошук тегів..."
					/>
				</div>

				<div className="space-y-1.5">
					<span className="text-sm font-medium text-ink">Надавані послуги</span>
					<MultiSelect
						options={serviceOptions}
						selectedIds={selectedServiceIds}
						onChange={setSelectedServiceIds}
						onSearchChange={setServiceSearch}
						isLoading={isServicesPending}
						isFetching={isServicesFetching}
						icon={ClipboardList}
						placeholder="Обрати послуги"
						selectedLabel={(count) => `Послуги (${count})`}
						searchPlaceholder="Пошук послуг..."
					/>
				</div>
			</div>

			<Textarea
				label="Біографія та досвід"
				rows={3}
				error={errors.bio?.message}
				{...register('bio')}
			/>
		</form>
	)
}

function VetFormModal({ isOpen, onClose, vet = null }) {
	const isEdit = Boolean(vet?.userId || vet?.id)
	const createMutation = useCreateVet()
	const updateMutation = useUpdateVet()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const handleSafeClose = () => {
		if (!isSaving) onClose?.()
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title={isEdit ? 'Редагувати ветеринара' : 'Додати ветеринара'}
			description="Заповніть дані профілю, привʼяжіть теги спеціалізацій та послуги."
			size="lg"
			closeOnBackdrop={!isSaving}
			closeOnEscape={!isSaving}
			footer={
				<>
					<Button variant="outline" onClick={handleSafeClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-vet-form" loading={isSaving}>
						{isEdit ? 'Зберегти зміни' : 'Створити лікаря'}
					</Button>
				</>
			}
		>
			{isOpen ? (
				<VetFormBody
					key={vet?.userId || vet?.id || 'create-vet'}
					vet={vet}
					isEdit={isEdit}
					onClose={onClose}
					createMutation={createMutation}
					updateMutation={updateMutation}
				/>
			) : null}
		</Modal>
	)
}

export default VetFormModal