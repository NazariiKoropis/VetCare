// External libraries
import { Loader2 } from 'lucide-react'

// Components
import PageSizeSelect from '@ui/PageSizeSelect.jsx'

function ServicesResultsBar({
	pagination,
	isFetching,
	limit,
	pageLimitOptions,
	onLimitChange,
}) {
	return (
		<div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted tabular-nums sm:text-sm">
			<div className="flex flex-wrap items-center gap-3">
				<span>
					Знайдено послуг:{' '}
					<strong className="text-ink">{pagination.total}</strong>
					{pagination.totalPages > 1
						? ` · Сторінка ${pagination.page} з ${pagination.totalPages}`
						: ''}
				</span>

				{isFetching ? (
					<span className="inline-flex items-center gap-1.5 text-primary">
						<Loader2
							aria-hidden="true"
							className="h-3.5 w-3.5 animate-spin"
						/>
						<span>Оновлення...</span>
					</span>
				) : null}
			</div>

			<PageSizeSelect
				ariaLabel="Кількість послуг на сторінці"
				value={limit}
				onChange={onLimitChange}
				options={pageLimitOptions}
			/>
		</div>
	)
}

export default ServicesResultsBar
