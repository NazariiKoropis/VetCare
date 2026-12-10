// External libraries
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

const buildPaginationRange = (currentPage, totalPages) => {
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, index) => index + 1)
	}

	if (currentPage <= 4) {
		return [1, 2, 3, 4, 5, 'ellipsis-end', totalPages]
	}

	if (currentPage >= totalPages - 3) {
		return [
			1,
			'ellipsis-start',
			totalPages - 4,
			totalPages - 3,
			totalPages - 2,
			totalPages - 1,
			totalPages,
		]
	}

	return [
		1,
		'ellipsis-start',
		currentPage - 1,
		currentPage,
		currentPage + 1,
		'ellipsis-end',
		totalPages,
	]
}

function Pagination({
	page = 1,
	totalPages = 1,
	onPageChange,
	disabled = false,
	className,
}) {
	const safeTotalPages = Math.max(1, Number(totalPages) || 1)
	const currentPage = Math.min(
		Math.max(1, Number(page) || 1),
		safeTotalPages
	)

	if (safeTotalPages <= 1) {
		return null
	}

	const items = buildPaginationRange(currentPage, safeTotalPages)
	const canGoPrev = !disabled && currentPage > 1
	const canGoNext = !disabled && currentPage < safeTotalPages

	const handleSelectPage = (targetPage) => {
		if (
			disabled ||
			targetPage === currentPage ||
			targetPage < 1 ||
			targetPage > safeTotalPages ||
			typeof onPageChange !== 'function'
		) {
			return
		}

		onPageChange(targetPage)
	}

	return (
		<nav
			aria-label="Пагінація"
			className={cn(
				'flex flex-wrap items-center justify-center gap-1.5 select-none',
				className
			)}
		>
			<button
				type="button"
				onClick={() => handleSelectPage(currentPage - 1)}
				disabled={!canGoPrev}
				aria-label="Попередня сторінка"
				className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-border-subtle bg-surface px-3 text-sm font-medium text-ink transition hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-50"
			>
				<ChevronLeft
					aria-hidden="true"
					className="h-4 w-4"
				/>
				<span>Назад</span>
			</button>

			<div className="flex items-center gap-1 tabular-nums">
				{items.map((item) => {
					if (typeof item === 'string') {
						return (
							<span
								key={item}
								aria-hidden="true"
								className="inline-flex h-9 w-8 items-center justify-center text-sm text-ink-faint"
							>
								…
							</span>
						)
					}

					const isActive = item === currentPage

					return (
						<button
							key={item}
							type="button"
							onClick={() => handleSelectPage(item)}
							disabled={disabled}
							aria-current={isActive ? 'page' : undefined}
							aria-label={`Сторінка ${item}`}
							className={cn(
								'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl px-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:pointer-events-none disabled:opacity-50',
								isActive
									? 'bg-primary text-primary-foreground shadow-xs'
									: 'border border-border-subtle bg-surface text-ink hover:bg-subtle'
							)}
						>
							{item}
						</button>
					)
				})}
			</div>

			<button
				type="button"
				onClick={() => handleSelectPage(currentPage + 1)}
				disabled={!canGoNext}
				aria-label="Наступна сторінка"
				className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-border-subtle bg-surface px-3 text-sm font-medium text-ink transition hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-50"
			>
				<span>Далі</span>
				<ChevronRight
					aria-hidden="true"
					className="h-4 w-4"
				/>
			</button>
		</nav>
	)
}

export default Pagination
