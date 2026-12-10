// External libraries
import { create } from 'zustand'

// Constants, config & utils
import {
	STORAGE_KEYS,
	DEFAULT_THEME,
	AVAILABLE_THEMES,
} from '@constants/storage.js'

const isValidTheme = (value) => AVAILABLE_THEMES.includes(value)

const applyThemeToDom = (theme) => {
	if (typeof document === 'undefined') return

	const resolvedTheme = isValidTheme(theme) ? theme : DEFAULT_THEME

	document.documentElement.setAttribute('data-theme', resolvedTheme)
	document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
}

const getInitialTheme = () => {
	if (typeof window === 'undefined') return DEFAULT_THEME

	try {
		const saved = window.localStorage.getItem(STORAGE_KEYS.THEME)
		if (isValidTheme(saved)) return saved

		const prefersDark = window.matchMedia?.(
			'(prefers-color-scheme: dark)'
		).matches
		return prefersDark ? 'dark' : DEFAULT_THEME
	} catch {
		return DEFAULT_THEME
	}
}

const useThemeStore = create((set, get) => ({
	theme: getInitialTheme(),

	setTheme: (nextTheme) => {
		const normalized = isValidTheme(nextTheme) ? nextTheme : DEFAULT_THEME

		try {
			window.localStorage.setItem(STORAGE_KEYS.THEME, normalized)
		} catch {
			// Ignore storage write errors in restricted contexts
		}

		applyThemeToDom(normalized)
		set({ theme: normalized })
	},

	toggleTheme: () => {
		const currentTheme = get().theme
		const nextTheme = currentTheme === 'dark' ? 'light' : 'dark'
		get().setTheme(nextTheme)
	},
}))

export { useThemeStore, applyThemeToDom }
