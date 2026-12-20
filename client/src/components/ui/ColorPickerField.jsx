// External libraries
import { useId } from 'react'

// Constants, config & utils
import { getHexBadgeStyle, isValidHexColor } from '@utils/color-badge.js'

// Components
import Input from '@ui/Input.jsx'

const DEFAULT_FALLBACK_HEX = '#1E3F35'

function ColorPickerField({
	label = 'Колір бейджа',
	value = DEFAULT_FALLBACK_HEX,
	onChange,
	presets = [],
	previewText = 'Приклад бейджа',
	placeholder = DEFAULT_FALLBACK_HEX,
	error,
}) {
	const colorInputId = useId()
	const textInputId = useId()

	const normalizedValue = typeof value === 'string' ? value.trim() : ''
	const validHex = isValidHexColor(normalizedValue)
		? normalizedValue.toUpperCase()
		: DEFAULT_FALLBACK_HEX

	const handleChange = (nextValue) => {
		onChange?.(nextValue)
	}

	return (
		<div className="space-y-2.5">
			<label
				htmlFor={textInputId}
				className="block text-sm font-medium text-ink"
			>
				{label}
			</label>

			<div className="flex flex-wrap items-center gap-2.5">
				<label
					htmlFor={colorInputId}
					title="Відкрити палітру кольорів"
					className="relative flex h-10 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-surface p-1 transition hover:border-border-strong focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
				>
					<input
						id={colorInputId}
						type="color"
						value={validHex}
						onChange={(event) =>
							handleChange(event.target.value.toUpperCase())
						}
						aria-label="Обрати колір у палітрі"
						className="h-full w-full cursor-pointer rounded-lg border-0 bg-transparent p-0"
					/>
				</label>

				<Input
					id={textInputId}
					value={value}
					onChange={(event) => handleChange(event.target.value)}
					placeholder={placeholder}
					containerClassName="min-w-32 flex-1"
					className="font-mono uppercase"
					error={error}
				/>

				<span
					style={getHexBadgeStyle(validHex)}
					className="inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-xs font-semibold"
				>
					{previewText}
				</span>
			</div>

			{presets.length > 0 ? (
				<div className="flex flex-wrap items-center gap-2">
					{presets.map((hex) => {
						const isActive = validHex === hex.toUpperCase()
						return (
							<button
								key={hex}
								type="button"
								aria-label={`Обрати колір ${hex}`}
								onClick={() => handleChange(hex.toUpperCase())}
								className="h-7 w-7 cursor-pointer rounded-full border-2 transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
								style={{
									backgroundColor: hex,
									borderColor: isActive
										? 'var(--text-primary)'
										: 'transparent',
								}}
							/>
						)
					})}
				</div>
			) : null}
		</div>
	)
}

export default ColorPickerField