// External libraries
import { useId } from 'react'
import { ChevronDown } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

function Select({
	id,
	label,
	error,
	hint,
	options = [],
	placeholder,
	placeholderDisabled = false,
	required = false,
	disabled = false,
	className,
	containerClassName,
	children,
	ref,
	...props
}) {
	const generatedId = useId()
	const selectId = id || generatedId
	const hintId = `${selectId}-hint`
	const errorId = `${selectId}-error`

	const describedBy = [hint ? hintId : null, error ? errorId : null]
		.filter(Boolean)
		.join(' ')

	return (
		<div className={cn('flex flex-col gap-1.5', containerClassName)}>
			{label ? (
				<label
					htmlFor={selectId}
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
				<select
					ref={ref}
					id={selectId}
					disabled={disabled}
					required={required}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy || undefined}
					className={cn(
						'h-10 w-full appearance-none rounded-xl border bg-surface pr-10 pl-3.5 text-sm text-ink transition duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-65',
						error
							? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
							: 'border-border-subtle hover:border-border-strong focus:border-primary focus:ring-primary/20',
						className
					)}
					{...props}
				>
					{placeholder !== undefined ? (
						<option
							value=""
							disabled={placeholderDisabled}
						>
							{placeholder}
						</option>
					) : null}

					{children
						? children
						: options.map((option) => (
								<option
									key={String(option.value)}
									value={option.value}
									disabled={Boolean(option.disabled)}
								>
									{option.label}
								</option>
							))}
				</select>

				<ChevronDown
					aria-hidden="true"
					className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
				/>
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
					className="text-xs font-medium text-red-600 dark:text-red-400"
				>
					{error}
				</p>
			) : null}
		</div>
	)
}

export default Select
