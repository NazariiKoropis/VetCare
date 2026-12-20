// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle } from 'lucide-react'

// API & hooks
import { useUpdateMe } from '@hooks/useAuth.js'

// State & schemas
import { updateProfileSchema } from '@schemas/auth.schema.js'

// Constants, config & utils
import { GENDER_VALUES, PET_GENDER_LABELS } from '@constants/pets.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import Select from '@ui/Select.jsx'

const GENDER_OPTIONS = GENDER_VALUES.map((value) => ({
	value,
	label:
		value === 'MALE'
			? 'Чоловіча'
			: value === 'FEMALE'
				? 'Жіноча'
				: PET_GENDER_LABELS[value],
}))

const toDateInputValue = (dateValue) => {
	if (!dateValue) return ''
	if (typeof dateValue === 'string') return dateValue.slice(0, 10)
	if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
		return dateValue.toISOString().slice(0, 10)
	}
	return ''
}

const getDefaultValues = (user) => ({
	firstName: user?.firstName || '',
	lastName: user?.lastName || '',
	phone: user?.phone || '',
	gender: user?.gender || '',
	birthDate: toDateInputValue(user?.birthDate),
})

function EditProfileFormBody({ user, onClose, updateMeMutation }) {
	const [serverError, setServerError] = useState('')

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(updateProfileSchema),
		defaultValues: getDefaultValues(user),
	})

	const onSubmit = async (values) => {
		setServerError('')

		const payload = {
			firstName: values.firstName,
			lastName: values.lastName,
			phone: values.phone || null,
			gender: values.gender || null,
			birthDate: values.birthDate || null,
		}

		try {
			const response = await updateMeMutation.mutateAsync(payload)
			toast.success(response?.message || 'Профіль успішно оновлено')
			onClose?.()
		} catch (error) {
			applyServerFieldErrors(error, setError)
			setServerError(
				getErrorMessage(error, 'Не вдалося оновити профіль. Спробуйте ще раз.')
			)
		}
	}

	return (
		<form
			id="edit-profile-modal-form"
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

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Імʼя"
					autoComplete="given-name"
					required
					error={errors.firstName?.message}
					{...register('firstName')}
				/>

				<Input
					label="Прізвище"
					autoComplete="family-name"
					required
					error={errors.lastName?.message}
					{...register('lastName')}
				/>
			</div>

			<Input
				label="Телефон"
				type="tel"
				autoComplete="tel"
				placeholder="+380 67 123 45 67"
				error={errors.phone?.message}
				{...register('phone')}
			/>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Select
					label="Стать"
					placeholder="Не вказано"
					options={GENDER_OPTIONS}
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
		</form>
	)
}

function EditProfileModal({ isOpen, onClose, user }) {
	const updateMeMutation = useUpdateMe()

	const handleSafeClose = () => {
		if (!updateMeMutation.isPending) {
			onClose?.()
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title="Редагувати профіль"
			description="Оновіть особисті дані, щоб клініка могла швидко звʼязатися з вами щодо візиту."
			size="md"
			closeOnBackdrop={!updateMeMutation.isPending}
			closeOnEscape={!updateMeMutation.isPending}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={updateMeMutation.isPending}
					>
						Скасувати
					</Button>
					<Button
						type="submit"
						form="edit-profile-modal-form"
						loading={updateMeMutation.isPending}
					>
						Зберегти зміни
					</Button>
				</>
			}
		>
			{isOpen ? (
				<EditProfileFormBody
					key={user?.id || user?.updatedAt || 'profile'}
					user={user}
					onClose={onClose}
					updateMeMutation={updateMeMutation}
				/>
			) : null}
		</Modal>
	)
}

export default EditProfileModal
