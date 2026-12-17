// External libraries
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, LogIn } from 'lucide-react'

// API & hooks
import { useLogin } from '@hooks/useAuth.js'

// State & schemas
import { loginSchema } from '@schemas/auth.schema.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import AuthShell from '@pages/auth/sections/AuthShell.jsx'
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import PasswordInput from '@ui/PasswordInput.jsx'

function LoginPage() {
	const location = useLocation()
	const [serverError, setServerError] = useState('')
	const loginMutation = useLogin()

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: '',
			password: '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = await loginMutation.mutateAsync(values)
			toast.success(response?.message || 'Ви успішно увійшли в акаунт')
		} catch (error) {
			setServerError(
				getErrorMessage(error, 'Не вдалося увійти. Перевірте пошту та пароль.')
			)
		}
	}

	return (
		<AuthShell
			title="Вхід у кабінет"
			subtitle="Увійдіть, щоб керувати записами та медкартками улюбленців."
			from={location.state?.from}
			footer={
				<p>
					Ще не маєте акаунту?{' '}
					<Link
						to={ROUTES.REGISTER}
						state={location.state}
						className="font-semibold text-primary transition-colors hover:text-primary-hover focus:outline-none focus-visible:underline"
					>
						Зареєструватися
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
				<Input
					label="Електронна пошта"
					type="email"
					autoComplete="email"
					placeholder="name@example.com"
					required
					error={errors.email?.message}
					{...register('email')}
				/>

				<PasswordInput
					label="Пароль"
					autoComplete="current-password"
					placeholder="Введіть пароль"
					required
					error={errors.password?.message}
					{...register('password')}
				/>

				<div className="pt-1">
					<Button
						type="submit"
						fullWidth
						size="lg"
						loading={isSubmitting || loginMutation.isPending}
						leftIcon={<LogIn className="h-4 w-4" />}
					>
						Увійти
					</Button>
				</div>
			</form>
		</AuthShell>
	)
}

export default LoginPage
