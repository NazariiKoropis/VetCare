// External libraries
import { Moon, Sun } from 'lucide-react'

// State & schemas
import { useThemeStore } from '@store/theme.store.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'

function ThemeToggle({ className }) {
	const theme = useThemeStore(state => state.theme)
	const toggleTheme = useThemeStore(state => state.toggleTheme)

	const isDark = theme === 'dark'
	const label = isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'

	const buttonStyle =
		'group relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border-subtle bg-subtle text-ink shadow-2xs transition-all duration-200 ease-out hover:scale-105 hover:border-border-strong hover:bg-elevated active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 dark:border-border-strong/70 dark:bg-elevated dark:hover:border-border-strong'

	return (
		<button
			type="button"
			onClick={toggleTheme}
			aria-label={label}
			title={label}
			className={cn(buttonStyle, className)}
		>
			<Sun
				aria-hidden="true"
				strokeWidth={2}
				className={cn(
					'absolute h-4.5 w-4.5 text-amber-500 transition-all duration-300 ease-out motion-reduce:transition-none',
					isDark
						? 'rotate-0 scale-100 opacity-100 group-hover:rotate-45'
						: '-rotate-90 scale-0 opacity-0'
				)}
			/>
			<Moon
				aria-hidden="true"
				strokeWidth={2}
				className={cn(
					'absolute h-4.5 w-4.5 transition-all duration-300 ease-out motion-reduce:transition-none',
					isDark
						? 'rotate-90 scale-0 opacity-0'
						: 'rotate-0 scale-100 opacity-100 group-hover:-rotate-12'
				)}
			/>
		</button>
	)
}

export default ThemeToggle
