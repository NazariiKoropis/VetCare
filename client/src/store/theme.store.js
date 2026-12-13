// External libraries
import { create } from 'zustand'

// Constants, config & utils
import {
	STORAGE_KEYS,
	DEFAULT_THEME,
	AVAILABLE_THEMES,
} from '@constants/storage.js'

const THEME_TRANSITION_CLASS = 'theme-transitioning'
const THEME_TRANSITION_DURATION_MS = 260

let themeTransitionTimerId = null

const isValidTheme = (value) => AVAILABLE_THEMES.includes(value)

const startThemeTransition = () => {
	if (typeof document === 'undefined' || typeof window === 'undefined') {
		return
	}

	const prefersReducedMotion = window.matchMedia?.(
		'(prefers-reduced-motion: reduce)'
	).matches

	if (prefersReducedMotion) {
		document.documentElement.classList.remove(THEME_TRANSITION_CLASS)
		return
	}

	const root = document.documentElement
	root.classList.add(THEME_TRANSITION_CLASS)

	if (themeTransitionTimerId !== null) {
		window.clearTimeout(themeTransitionTimerId)
	}

	themeTransitionTimerId = window.setTimeout(() => {
		root.classList.remove(THEME_TRANSITION_CLASS)
		themeTransitionTimerId = null
	}, THEME_TRANSITION_DURATION_MS)
}

const applyThemeToDom = (theme, { animate = false } = {}) => {
	if (typeof document === 'undefined') return

	const resolvedTheme = isValidTheme(theme) ? theme : DEFAULT_THEME

	if (animate) {
		startThemeTransition()
	}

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
		const shouldAnimate = normalized !== get().theme

		if (typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(STORAGE_KEYS.THEME, normalized)
			} catch {
				// Ignore storage write errors in restricted contexts
			}
		}

		applyThemeToDom(normalized, { animate: shouldAnimate })
		set({ theme: normalized })
	},

	toggleTheme: () => {
		const currentTheme = get().theme
		const nextTheme = currentTheme === 'dark' ? 'light' : 'dark'
		get().setTheme(nextTheme)
	},
}))

export { useThemeStore, applyThemeToDom }
