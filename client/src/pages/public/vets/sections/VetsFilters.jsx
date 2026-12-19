// External libraries
import { Loader2, RotateCcw, Search, X } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'

// Components
import Card from '@ui/Card.jsx'
import Input from '@ui/Input.jsx'
import MultiSelect from '@ui/MultiSelect.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Select from '@ui/Select.jsx'

function VetsFilters({
	searchInput,
	onSearchChange,
	tags,
	isTagsPending,
	selectedTagIds,
	selectedTags,
	onTagIdsChange,
	onRemoveTag,
	onClearTags,
	serviceId,
	serviceOptions,
	onServiceChange,
	minRating,
	minRatingOptions,
	onMinRatingChange,
	shownSummary,
	isUpdating,
	hasAnyActiveFilter,
	onResetFilters,
	limit,
	pageLimitOptions,
	onLimitChange,
}) {
	return (
		<>
			<Card
				padding="md"
				className="mt-8 space-y-4"
			>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
					<div className="relative sm:col-span-2 lg:col-span-4">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							value={searchInput}
							onChange={(event) => onSearchChange(event.target.value)}
							placeholder="Пошук за імʼям чи спеціалізацією..."
							aria-label="Пошук ветеринара"
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => onSearchChange('')}
								aria-label="Очистити пошук"
								className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
							>
								<X
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
							</button>
						) : null}
					</div>

					<div className="lg:col-span-3">
						<MultiSelect
							options={tags}
							selectedIds={selectedTagIds}
							onChange={onTagIdsChange}
							isLoading={isTagsPending}
							placeholder="Усі теги"
							selectedLabel={(count) => `Теги (${count})`}
							searchPlaceholder="Пошук тегів..."
							loadingText="Завантаження тегів..."
							emptyText="Список тегів порожній"
							notFoundText="Теги не знайдено"
							ariaLabel="Фільтр за тегами"
							listboxLabel="Список тегів спеціалізацій"
						/>
					</div>

					<div className="lg:col-span-3">
						<Select
							aria-label="Фільтр за послугою"
							placeholder="Усі послуги"
							value={serviceId}
							onChange={(event) => onServiceChange(event.target.value)}
							options={serviceOptions}
						/>
					</div>

					<div className="lg:col-span-2">
						<Select
							aria-label="Фільтр за рейтингом"
							placeholder="Рейтинг: усі"
							value={minRating}
							onChange={(event) => onMinRatingChange(event.target.value)}
							options={minRatingOptions}
						/>
					</div>
				</div>

				{selectedTags.length > 0 ? (
					<div
						aria-label="Обрані теги"
						className="flex flex-wrap items-center gap-2"
					>
						{selectedTags.map((tag) => {
							const customTagStyle = getHexBadgeStyle(tag.color)
							return (
								<span
									key={tag.id}
									style={customTagStyle}
									className={cn(
										'inline-flex items-center gap-1.5 rounded-full border py-1 pr-2 pl-3 text-xs font-semibold',
										!customTagStyle &&
											'border-primary/25 bg-primary-soft text-primary'
									)}
								>
									<span>{tag.name}</span>
									<button
										type="button"
										onClick={() => onRemoveTag(tag.id)}
										aria-label={`Прибрати тег ${tag.name}`}
										className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:hover:bg-white/15"
									>
										<X
											aria-hidden="true"
											className="h-3 w-3"
										/>
									</button>
								</span>
							)
						})}

						<button
							type="button"
							onClick={onClearTags}
							className="cursor-pointer px-1.5 py-1 text-xs font-semibold text-ink-muted transition-colors hover:text-primary focus:outline-none focus-visible:underline"
						>
							Очистити теги
						</button>
					</div>
				) : null}

				<div className="hidden items-center justify-between gap-4 border-t border-border-subtle pt-3 text-sm md:flex">
					<span className="inline-flex items-center gap-1.5 text-ink-muted tabular-nums">
						{shownSummary}
						{isUpdating ? (
							<Loader2
								aria-label="Оновлення списку"
								className="h-3.5 w-3.5 animate-spin text-primary"
							/>
						) : null}
					</span>

					<div className="flex items-center gap-4">
						<button
							type="button"
							onClick={onResetFilters}
							disabled={!hasAnyActiveFilter}
							className={cn(
								'inline-flex items-center gap-1.5 font-semibold transition-colors duration-150 focus:outline-none focus-visible:underline',
								hasAnyActiveFilter
									? 'cursor-pointer text-ink hover:text-primary'
									: 'cursor-default text-ink-faint opacity-55'
							)}
						>
							<RotateCcw
								aria-hidden="true"
								className="h-3.5 w-3.5"
							/>
							<span>Скинути фільтри</span>
						</button>

						<PageSizeSelect
							ariaLabel="Кількість лікарів на сторінці"
							value={limit}
							onChange={onLimitChange}
							options={pageLimitOptions}
						/>
					</div>
				</div>
			</Card>

			<div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm md:hidden">
				<span className="inline-flex items-center gap-1.5 text-ink-muted tabular-nums">
					{shownSummary}
					{isUpdating ? (
						<Loader2
							aria-label="Оновлення списку"
							className="h-3.5 w-3.5 animate-spin text-primary"
						/>
					) : null}
				</span>

				<div className="flex items-center gap-3">
					<button
						type="button"
						onClick={onResetFilters}
						disabled={!hasAnyActiveFilter}
						className={cn(
							'font-semibold transition-colors duration-150',
							hasAnyActiveFilter
								? 'cursor-pointer text-primary hover:text-primary-hover'
								: 'cursor-default text-ink-faint opacity-55'
						)}
					>
						Скинути
					</button>

					<PageSizeSelect
						ariaLabel="Кількість лікарів на сторінці"
						value={limit}
						onChange={onLimitChange}
						options={pageLimitOptions}
					/>
				</div>
			</div>
		</>
	)
}

export default VetsFilters
