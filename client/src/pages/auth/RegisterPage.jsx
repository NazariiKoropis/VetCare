// External libraries
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, UserPlus } from 'lucide-react'

// API & hooks
import { useRegister } from '@hooks/useAuth.js'

// State & schemas
import { registerSchema } from '@schemas/auth.schema.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import AuthShell from '@pages/auth/sections/AuthShell.jsx'
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import PasswordInput from '@ui/PasswordInput.jsx'

function RegisterPage() {
	const location = useLocation()
	const [serverError, setServerError] = useState('')
	const registerMutation = useRegister()

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			firstName: '',
			lastName: '',
			email: '',
			phone: '',
			password: '',
			confirmPassword: '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')

		const payload = {
			firstName: values.firstName,
			lastName: values.lastName,
			email: values.email,
			password: values.password,
			...(values.phone ? { phone: values.phone } : {}),
		}

		try {
			const response = await registerMutation.mutateAsync(payload)
			toast.success(response?.message || 'Акаунт успішно створено!')
		} catch (error) {
			setServerError(
				getErrorMessage(
					error,
					'Не вдалося завершити реєстрацію. Спробуйте ще раз.'
				)
			)
		}
	}

	return (
		<AuthShell
			title="Створення акаунту"
			subtitle="Зареєструйтеся, щоб записуватися онлайн і зберігати історію лікування."
			from={location.state?.from}
			footer={
				<p>
					Вже маєте акаунт?{' '}
					<Link
						to={ROUTES.LOGIN}
						state={location.state}
						className="font-semibold text-primary transition-colors hover:text-primary-hover focus:outline-none focus-visible:underline"
					>
						Увійти
					</Link>
				</p>
			}
		>
			{serverError ? (
				<div
					role="alert"
					className="mt-5 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger"
				>
					<AlertCircle
						aria-hidden="true"
						className="mt-0.5 h-4 w-4 shrink-0"
					/>
					<span>{serverError}</span>
				</div>
			) : null}

			<form
				onSubmit={handleSubmit(onSubmit)}
				noValidate
				className="mt-6 space-y-4"
			>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input
						label="Імʼя"
						autoComplete="given-name"
						placeholder="Олена"
						required
						error={errors.firstName?.message}
						{...register('firstName')}
					/>

					<Input
						label="Прізвище"
						autoComplete="family-name"
						placeholder="Коваленко"
						required
						error={errors.lastName?.message}
						{...register('lastName')}
					/>
				</div>

				<Input
					label="Електронна пошта"
					type="email"
					autoComplete="email"
					placeholder="name@example.com"
					required
					error={errors.email?.message}
					{...register('email')}
				/>

				<Input
					label="Телефон"
					type="tel"
					autoComplete="tel"
					placeholder="+380 67 123 45 67"
					hint="Опціонально — для швидкого звʼязку щодо візиту"
					error={errors.phone?.message}
					{...register('phone')}
				/>

				<PasswordInput
					label="Пароль"
					autoComplete="new-password"
					placeholder="Щонайменше 6 символів"
					required
					error={errors.password?.message}
					{...register('password')}
				/>

				<PasswordInput
					label="Підтвердження пароля"
					autoComplete="new-password"
					placeholder="Повторіть пароль"
					required
					error={errors.confirmPassword?.message}
					{...register('confirmPassword')}
				/>

				<div className="pt-1">
					<Button
						type="submit"
						fullWidth
						size="lg"
						loading={isSubmitting || registerMutation.isPending}
						leftIcon={<UserPlus className="h-4 w-4" />}
					>
						Створити акаунт
					</Button>
				</div>
			</form>
		</AuthShell>
	)
}

export default RegisterPage
