;(function () {
	try {
		var saved = localStorage.getItem('vetcare_theme')
		var prefersDark =
			window.matchMedia &&
			window.matchMedia('(prefers-color-scheme: dark)').matches

		var theme =
			saved === 'light' || saved === 'dark'
				? saved
				: prefersDark
					? 'dark'
					: 'light'
		var root = document.documentElement

		root.setAttribute('data-theme', theme)
		root.classList.toggle('dark', theme === 'dark')
	} catch {
		document.documentElement.setAttribute('data-theme', 'light')
	}
})()
