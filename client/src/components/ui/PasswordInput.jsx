// External libraries
import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

function PasswordInput({
	id,
	label,
	error,
	hint,
	required = false,
	disabled = false,
	className,
	containerClassName,
	ref,
	...props
}) {
	const generatedId = useId()
	const inputId = id || generatedId
	const hintId = `${inputId}-hint`
	const errorId = `${inputId}-error`

	const [isVisible, setIsVisible] = useState(false)

	const describedBy = [hint ? hintId : null, error ? errorId : null]
		.filter(Boolean)
		.join(' ')

	return (
		<div className={cn('flex flex-col gap-1.5', containerClassName)}>
			{label ? (
				<label
					htmlFor={inputId}
					className="text-sm font-medium text-ink"
				>
					{label}
					{required ? (
						<span
							aria-hidden="true"
							className="ml-1 text-accent"
						>
							*
						</span>
					) : null}
				</label>
			) : null}

			<div className="relative">
				<input
					ref={ref}
					id={inputId}
					type={isVisible ? 'text' : 'password'}
					disabled={disabled}
					required={required}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy || undefined}
					className={cn(
						'h-10 w-full rounded-xl border bg-surface pr-11 pl-3.5 text-sm text-ink placeholder:text-ink-faint transition duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-65',
						error
							? 'border-danger focus:border-danger focus:ring-danger/20'
							: 'border-border-subtle hover:border-border-strong focus:border-primary focus:ring-primary/20',
						className
					)}
					{...props}
				/>

				<button
					type="button"
					disabled={disabled}
					onClick={() => setIsVisible((prev) => !prev)}
					aria-label={isVisible ? 'Сховати пароль' : 'Показати пароль'}
					aria-pressed={isVisible}
					className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-subtle hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{isVisible ? (
						<EyeOff
							aria-hidden="true"
							className="h-4 w-4"
						/>
					) : (
						<Eye
							aria-hidden="true"
							className="h-4 w-4"
						/>
					)}
				</button>
			</div>

			{hint && !error ? (
				<p
					id={hintId}
					className="text-xs text-ink-muted"
				>
					{hint}
				</p>
			) : null}

			{error ? (
				<p
					id={errorId}
					role="alert"
					className="text-xs font-medium text-danger"
				>
					{error}
				</p>
			) : null}
		</div>
	)
}

export default PasswordInput
