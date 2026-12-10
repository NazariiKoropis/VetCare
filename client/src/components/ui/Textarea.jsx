// External libraries
import { useId } from 'react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

function Textarea({
	id,
	label,
	error,
	hint,
	rows = 4,
	required = false,
	disabled = false,
	className,
	containerClassName,
	ref,
	...props
}) {
	const generatedId = useId()
	const textareaId = id || generatedId
	const hintId = `${textareaId}-hint`
	const errorId = `${textareaId}-error`

	const describedBy = [hint ? hintId : null, error ? errorId : null]
		.filter(Boolean)
		.join(' ')

	return (
		<div className={cn('flex flex-col gap-1.5', containerClassName)}>
			{label ? (
				<label
					htmlFor={textareaId}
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

			<textarea
				ref={ref}
				id={textareaId}
				rows={rows}
				disabled={disabled}
				required={required}
				aria-invalid={Boolean(error)}
				aria-describedby={describedBy || undefined}
				className={cn(
					'w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-65',
					error
						? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
						: 'border-border-subtle hover:border-border-strong focus:border-primary focus:ring-primary/20',
					className
				)}
				{...props}
			/>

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
					className="text-xs font-medium text-red-600 dark:text-red-400"
				>
					{error}
				</p>
			) : null}
		</div>
	)
}

export default Textarea
