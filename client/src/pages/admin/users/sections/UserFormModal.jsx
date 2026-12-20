// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle } from 'lucide-react'

// API & hooks
import { useCreateUser } from '@hooks/useUsers.js'

// State & schemas
import { createUserSchema } from '@schemas/user.schema.js'

// Constants, config & utils
import { GENDER_VALUES, PET_GENDER_LABELS } from '@constants/pets.js'
import { ROLES, ROLE_LABELS } from '@constants/roles.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import Select from '@ui/Select.jsx'

const ROLE_OPTIONS = [
	{ value: ROLES.CLIENT, label: ROLE_LABELS[ROLES.CLIENT] || 'Клієнт' },
	{ value: ROLES.VET, label: ROLE_LABELS[ROLES.VET] || 'Ветеринар' },
	{ value: ROLES.ADMIN, label: ROLE_LABELS[ROLES.ADMIN] || 'Адміністратор' },
]

const GENDER_OPTIONS = GENDER_VALUES.map((value) => ({
	value,
	label: PET_GENDER_LABELS[value] || value,
}))

function UserFormBody({ onClose, createMutation }) {
	const [serverError, setServerError] = useState('')

	const {
		register,
		handleSubmit,
		control,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(createUserSchema),
		defaultValues: {
			email: '',
			password: '',
			firstName: '',
			lastName: '',
			phone: '',
			gender: '',
			birthDate: '',
			role: ROLES.CLIENT,
			specialization: '',
		},
	})

	const selectedRole = useWatch({ control, name: 'role' })
	const isVetRole = selectedRole === ROLES.VET

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = await createMutation.mutateAsync({
				email: values.email,
				password: values.password,
				firstName: values.firstName,
				lastName: values.lastName,
				phone: values.phone || null,
				gender: values.gender || null,
				birthDate: values.birthDate || null,
				role: values.role,
				specialization: isVetRole ? values.specialization : null,
			})
			toast.success(response?.message || 'Користувача успішно створено')
			onClose?.()
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			setServerError(
				getErrorMessage(submitError, 'Не вдалося створити користувача.')
			)
		}
	}

	return (
		<form
			id="admin-create-user-form"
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

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input
					label="Email"
					type="email"
					required
					placeholder="user@vetcare.com"
					error={errors.email?.message}
					{...register('email')}
				/>
				<Input
					label="Пароль"
					type="password"
					required
					placeholder="Мінімум 6 символів"
					error={errors.password?.message}
					{...register('password')}
				/>
			</div>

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
					placeholder="+380671234567"
					error={errors.phone?.message}
					{...register('phone')}
				/>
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

			<Select
				label="Роль"
				required
				options={ROLE_OPTIONS}
				error={errors.role?.message}
				{...register('role')}
			/>

			{isVetRole ? (
				<Input
					label="Спеціалізація ветеринара"
					required
					placeholder="Наприклад: Терапевт, Хірург"
					error={errors.specialization?.message}
					{...register('specialization')}
				/>
			) : null}
		</form>
	)
}

function UserFormModal({ isOpen, onClose }) {
	const createMutation = useCreateUser()

	const handleSafeClose = () => {
		if (!createMutation.isPending) onClose?.()
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title="Створити користувача"
			description="Додайте новий обліковий запис клієнта, ветеринара або адміністратора."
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
						form="admin-create-user-form"
						loading={createMutation.isPending}
					>
						Створити користувача
					</Button>
				</>
			}
		>
			{isOpen ? (
				<UserFormBody
					onClose={onClose}
					createMutation={createMutation}
				/>
			) : null}
		</Modal>
	)
}

export default UserFormModal