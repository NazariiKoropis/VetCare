// External libraries
import { Layers, RotateCcw, Search, X } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import Input from '@ui/Input.jsx'
import MultiSelect from '@ui/MultiSelect.jsx'
import Select from '@ui/Select.jsx'

function ServicesFilters({
	searchInput,
	onSearchChange,
	minPriceInput,
	onMinPriceChange,
	maxPriceInput,
	onMaxPriceChange,
	liveMinInvalid,
	liveMaxInvalid,
	livePriceError,
	sortKey,
	sortOptions,
	onSortChange,
	categories,
	isCategoriesPending,
	selectedCategoryIds,
	selectedCategories,
	onCategoryIdsChange,
	onRemoveCategory,
	onClearCategories,
	hasAnyActiveFilter,
	onResetFilters,
}) {
	return (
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
						placeholder="Пошук за назвою або описом..."
						aria-label="Пошук послуги"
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
						options={categories}
						selectedIds={selectedCategoryIds}
						onChange={onCategoryIdsChange}
						isLoading={isCategoriesPending}
						icon={Layers}
						placeholder="Усі категорії"
						selectedLabel={(count) => `Категорії (${count})`}
						searchPlaceholder="Пошук категорій..."
						loadingText="Завантаження категорій..."
						emptyText="Список категорій порожній"
						notFoundText="Категорії не знайдено"
						ariaLabel="Фільтр за категоріями"
						listboxLabel="Список категорій послуг"
					/>
				</div>

				<div className="lg:col-span-3">
					<div className="grid grid-cols-2 gap-2">
						<Input
							type="number"
							min="0"
							step="50"
							inputMode="decimal"
							value={minPriceInput}
							onChange={(event) => onMinPriceChange(event.target.value)}
							placeholder="Ціна від, грн"
							aria-label="Мінімальна ціна, грн"
							aria-invalid={Boolean(liveMinInvalid || livePriceError)}
							className={cn(
								(liveMinInvalid || livePriceError) &&
									'border-danger focus:border-danger focus:ring-danger/20'
							)}
						/>
						<Input
							type="number"
							min="0"
							step="50"
							inputMode="decimal"
							value={maxPriceInput}
							onChange={(event) => onMaxPriceChange(event.target.value)}
							placeholder="Ціна до, грн"
							aria-label="Максимальна ціна, грн"
							aria-invalid={Boolean(liveMaxInvalid || livePriceError)}
							className={cn(
								(liveMaxInvalid || livePriceError) &&
									'border-danger focus:border-danger focus:ring-danger/20'
							)}
						/>
					</div>

					{livePriceError ? (
						<p
							role="alert"
							className="mt-1.5 text-xs font-medium text-danger"
						>
							{livePriceError}
						</p>
					) : null}
				</div>

				<div className="lg:col-span-2">
					<Select
						aria-label="Сортування послуг"
						value={sortKey}
						onChange={onSortChange}
						options={sortOptions}
					/>
				</div>
			</div>

			{selectedCategories.length > 0 ? (
				<div
					aria-label="Обрані категорії"
					className="flex flex-wrap items-center gap-2"
				>
					{selectedCategories.map((category) => {
						const customStyle = getHexBadgeStyle(category.color)
						return (
							<span
								key={category.id}
								style={customStyle}
								className={cn(
									'inline-flex items-center gap-1.5 rounded-full border py-1 pr-2 pl-3 text-xs font-semibold',
									!customStyle &&
										'border-primary/25 bg-primary-soft text-primary'
								)}
							>
								<span>{category.name}</span>
								<button
									type="button"
									onClick={() => onRemoveCategory(category.id)}
									aria-label={`Прибрати категорію ${category.name}`}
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
						onClick={onClearCategories}
						className="cursor-pointer px-1.5 py-1 text-xs font-semibold text-ink-muted transition-colors hover:text-primary focus:outline-none focus-visible:underline"
					>
						Очистити категорії
					</button>
				</div>
			) : null}

			{hasAnyActiveFilter ? (
				<div className="flex items-center justify-end border-t border-border-subtle pt-3">
					<Button
						variant="ghost"
						size="sm"
						leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
						onClick={onResetFilters}
					>
						Скинути фільтри
					</Button>
				</div>
			) : null}
		</Card>
	)
}

export default ServicesFilters
