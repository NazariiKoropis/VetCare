// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle } from 'lucide-react'

// API & hooks
import { useUpdateUserRole } from '@hooks/useUsers.js'

// State & schemas
import { updateUserRoleSchema } from '@schemas/user.schema.js'

// Constants, config & utils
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

function ChangeRoleBody({ user, onClose, updateRoleMutation }) {
	const [serverError, setServerError] = useState('')

	const {
		register,
		handleSubmit,
		control,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(updateUserRoleSchema),
		defaultValues: {
			role: user.role,
			specialization: user.veterinarian?.specialization || '',
		},
	})

	const selectedRole = useWatch({ control, name: 'role' })
	const isVetRole = selectedRole === ROLES.VET
	const isSameRole = selectedRole === user.role

	const onSubmit = async (values) => {
		setServerError('')

		if (isSameRole) {
			onClose?.()
			return
		}

		try {
			const response = await updateRoleMutation.mutateAsync({
				id: user.id,
				payload: {
					role: values.role,
					specialization: isVetRole ? values.specialization : null,
				},
			})
			toast.success(
				response?.message ||
					`Роль змінено на «${ROLE_LABELS[values.role] || values.role}»`
			)
			onClose?.()
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			setServerError(
				getErrorMessage(submitError, 'Не вдалося змінити роль користувача.')
			)
		}
	}

	return (
		<form
			id="admin-change-role-form"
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

			<p className="text-sm text-ink-muted">
				Після зміни ролі всі активні сесії цього користувача буде завершено, щоб застосувати нові права доступу.
			</p>

			<Select
				label="Нова роль"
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

			{user.role === ROLES.VET && selectedRole !== ROLES.VET ? (
				<p className="rounded-xl border border-accent/30 bg-accent-soft/60 px-3.5 py-2.5 text-xs text-ink">
					Якщо у цього ветеринара вже є записи, графіки змін або медичні протоколи, сервер відхилить зміну ролі (409 Conflict).
				</p>
			) : null}
		</form>
	)
}

function ChangeRoleModal({ isOpen, onClose, user }) {
	const updateRoleMutation = useUpdateUserRole()
	const fullName = user
		? [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
			user.email
		: ''

	const handleSafeClose = () => {
		if (!updateRoleMutation.isPending) onClose?.()
	}

	return (
		<Modal
			isOpen={isOpen && Boolean(user)}
			onClose={handleSafeClose}
			title="Змінити роль користувача"
			description={fullName}
			size="sm"
			closeOnBackdrop={!updateRoleMutation.isPending}
			closeOnEscape={!updateRoleMutation.isPending}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={updateRoleMutation.isPending}
					>
						Скасувати
					</Button>
					<Button
						type="submit"
						form="admin-change-role-form"
						loading={updateRoleMutation.isPending}
					>
						Зберегти роль
					</Button>
				</>
			}
		>
			{isOpen && user ? (
				<ChangeRoleBody
					key={user.id}
					user={user}
					onClose={onClose}
					updateRoleMutation={updateRoleMutation}
				/>
			) : null}
		</Modal>
	)
}

export default ChangeRoleModal