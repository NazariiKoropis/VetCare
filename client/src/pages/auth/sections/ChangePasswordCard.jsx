// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, KeyRound, ShieldCheck } from 'lucide-react'

// API & hooks
import { useChangePassword } from '@hooks/useAuth.js'

// State & schemas
import { changePasswordSchema } from '@schemas/auth.schema.js'

// Constants, config & utils
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import PasswordInput from '@ui/PasswordInput.jsx'

function ChangePasswordCard() {
	const [serverError, setServerError] = useState('')
	const changePasswordMutation = useChangePassword()

	const {
		register,
		handleSubmit,
		setError,
		reset,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(changePasswordSchema),
		defaultValues: {
			currentPassword: '',
			newPassword: '',
			confirmPassword: '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = await changePasswordMutation.mutateAsync({
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
			})
			reset()
			toast.success(
				response?.message ||
					'Пароль змінено. Інші активні сесії завершено.'
			)
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			setServerError(
				getErrorMessage(
					submitError,
					'Не вдалося змінити пароль. Перевірте поточний пароль.'
				)
			)
		}
	}

	return (
		<Card
			padding="lg"
			className="space-y-5"
		>
			<div className="flex items-start gap-3 border-b border-border-subtle pb-4">
				<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
					<KeyRound
						aria-hidden="true"
						className="h-5 w-5"
					/>
				</span>
				<div>
					<h2 className="text-lg font-bold tracking-tight text-ink">
						Зміна пароля
					</h2>
					<p className="mt-0.5 text-sm text-ink-muted">
						Після оновлення пароля всі інші сесії, окрім поточної, будуть автоматично завершені.
					</p>
				</div>
			</div>

			<form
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

				<PasswordInput
					label="Поточний пароль"
					autoComplete="current-password"
					required
					placeholder="Введіть поточний пароль"
					error={errors.currentPassword?.message}
					{...register('currentPassword')}
				/>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<PasswordInput
						label="Новий пароль"
						autoComplete="new-password"
						required
						placeholder="Щонайменше 6 символів"
						error={errors.newPassword?.message}
						{...register('newPassword')}
					/>

					<PasswordInput
						label="Підтвердження пароля"
						autoComplete="new-password"
						required
						placeholder="Повторіть новий пароль"
						error={errors.confirmPassword?.message}
						{...register('confirmPassword')}
					/>
				</div>

				<div className="flex justify-end pt-2">
					<Button
						type="submit"
						loading={changePasswordMutation.isPending}
						leftIcon={<ShieldCheck className="h-4 w-4" />}
					>
						Оновити пароль
					</Button>
				</div>
			</form>
		</Card>
	)
}

export default ChangePasswordCard