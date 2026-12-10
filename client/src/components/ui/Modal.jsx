// External libraries
import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

const MODAL_SIZES = {
	sm: 'max-w-md',
	md: 'max-w-lg',
	lg: 'max-w-2xl',
	xl: 'max-w-4xl',
}

function Modal({
	isOpen,
	open,
	onClose,
	title,
	description,
	size = 'md',
	closeOnBackdrop = true,
	closeOnEscape = true,
	footer,
	className,
	children,
}) {
	const isVisible = Boolean(isOpen ?? open)
	const baseId = useId()
	const titleId = `${baseId}-title`
	const descriptionId = `${baseId}-description`

	useEffect(() => {
		if (!isVisible) return undefined

		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		const handleKeyDown = (event) => {
			if (event.key === 'Escape' && closeOnEscape && typeof onClose === 'function') {
				onClose()
			}
		}

		document.addEventListener('keydown', handleKeyDown)

		return () => {
			document.body.style.overflow = previousOverflow
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [closeOnEscape, isVisible, onClose])

	if (!isVisible || typeof document === 'undefined') {
		return null
	}

	const handleBackdropClick = (event) => {
		if (
			event.target === event.currentTarget &&
			closeOnBackdrop &&
			typeof onClose === 'function'
		) {
			onClose()
		}
	}

	return createPortal(
		<div
			onClick={handleBackdropClick}
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
		>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby={title ? titleId : undefined}
				aria-describedby={description ? descriptionId : undefined}
				className={cn(
					'relative flex max-h-[90vh] w-full flex-col rounded-2xl border border-border-subtle bg-surface text-ink shadow-xl',
					MODAL_SIZES[size] || MODAL_SIZES.md,
					className
				)}
			>
				{title || typeof onClose === 'function' ? (
					<div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-4">
						<div className="min-w-0">
							{title ? (
								<h2
									id={titleId}
									className="text-lg font-semibold tracking-tight text-ink"
								>
									{title}
								</h2>
							) : null}
							{description ? (
								<p
									id={descriptionId}
									className="mt-1 text-sm text-ink-muted"
								>
									{description}
								</p>
							) : null}
						</div>

						{typeof onClose === 'function' ? (
							<button
								type="button"
								onClick={onClose}
								aria-label="Закрити модальне вікно"
								className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-subtle hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
							>
								<X
									aria-hidden="true"
									className="h-4 w-4"
								/>
							</button>
						) : null}
					</div>
				) : null}

				<div className="overflow-y-auto px-6 py-5">{children}</div>

				{footer ? (
					<div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle px-6 py-4">
						{footer}
					</div>
				) : null}
			</div>
		</div>,
		document.body
	)
}

export default Modal
