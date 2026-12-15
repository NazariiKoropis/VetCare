const overlayStack = []
let previousBodyOverflow = ''

const handleDocumentKeyDown = (event) => {
	if (event.key !== 'Escape' || overlayStack.length === 0) return

	const topOverlay = overlayStack[overlayStack.length - 1]
	topOverlay?.onEscape?.(event)
}

const registerOverlay = ({ id, onEscape }) => {
	if (typeof document === 'undefined') {
		return () => {}
	}

	if (overlayStack.length === 0) {
		previousBodyOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		document.addEventListener('keydown', handleDocumentKeyDown)
	}

	const existingIndex = overlayStack.findIndex((entry) => entry.id === id)
	if (existingIndex !== -1) {
		overlayStack.splice(existingIndex, 1)
	}

	overlayStack.push({ id, onEscape })

	let isCleanedUp = false

	return () => {
		if (isCleanedUp) return
		isCleanedUp = true

		const index = overlayStack.findIndex((entry) => entry.id === id)
		if (index !== -1) {
			overlayStack.splice(index, 1)
		}

		if (overlayStack.length === 0) {
			document.body.style.overflow = previousBodyOverflow
			document.removeEventListener('keydown', handleDocumentKeyDown)
		}
	}
}

export { registerOverlay }
