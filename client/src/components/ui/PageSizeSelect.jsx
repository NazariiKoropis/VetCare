// Constants, config & utils
import { cn } from '@utils/cn.js'

// Components
import Select from '@ui/Select.jsx'

const DEFAULT_PAGE_SIZE_OPTIONS = [8, 12, 24, 48]

const normalizeOptions = (options, suffix) =>
	options.map((option) => {
		if (typeof option === 'number' || typeof option === 'string') {
			const stringValue = String(option)
			return {
				value: stringValue,
				label: `${stringValue} ${suffix}`,
			}
		}

		return {
			...option,
			value: String(option.value),
		}
	})

function PageSizeSelect({
	value,
	onChange,
	options = DEFAULT_PAGE_SIZE_OPTIONS,
	suffix = 'на сторінці',
	ariaLabel = 'Кількість елементів на сторінці',
	disabled = false,
	className,
	containerClassName,
	...props
}) {
	const normalizedOptions = normalizeOptions(options, suffix)

	const handleChange = (event) => {
		const numericValue = Number(event.target.value)
		if (!Number.isFinite(numericValue)) return
		onChange?.(numericValue)
	}

	return (
		<Select
			aria-label={ariaLabel}
			value={String(value)}
			onChange={handleChange}
			options={normalizedOptions}
			disabled={disabled}
			className={cn('h-9 text-xs tabular-nums', className)}
			containerClassName={cn('w-40', containerClassName)}
			{...props}
		/>
	)
}

export default PageSizeSelect
