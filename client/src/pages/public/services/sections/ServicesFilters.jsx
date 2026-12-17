// External libraries
import { RotateCcw, Search, X } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import Input from '@ui/Input.jsx'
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
	categoryId,
	onSelectCategory,
	hasAnyActiveFilter,
	onResetFilters,
}) {
	return (
		<Card
			padding="md"
			className="mt-8 space-y-4"
		>
			<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
				<div className="relative md:col-span-5">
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

				<div className="md:col-span-4">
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

				<div className="md:col-span-3">
					<Select
						aria-label="Сортування послуг"
						value={sortKey}
						onChange={onSortChange}
						options={sortOptions}
					/>
				</div>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3.5">
				<div
					role="group"
					aria-label="Фільтр за категорією"
					className="flex flex-wrap items-center gap-2"
				>
					<button
						type="button"
						aria-pressed={!categoryId}
						onClick={() => onSelectCategory('')}
						className={cn(
							'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
							!categoryId
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border-subtle bg-subtle text-ink-muted hover:border-border-strong hover:text-ink'
						)}
					>
						Усі категорії
					</button>

					{categories.map((category) => {
						const isSelected = categoryId === category.id

						return (
							<button
								key={category.id}
								type="button"
								aria-pressed={isSelected}
								onClick={() => onSelectCategory(category.id)}
								className={cn(
									'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
									isSelected
										? 'border-primary bg-primary text-primary-foreground'
										: 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
								)}
							>
								{category.color ? (
									<span
										aria-hidden="true"
										className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15 dark:border-white/25"
										style={{ backgroundColor: category.color }}
									/>
								) : null}
								<span>{category.name}</span>
							</button>
						)
					})}
				</div>

				{hasAnyActiveFilter ? (
					<Button
						variant="ghost"
						size="sm"
						leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
						onClick={onResetFilters}
					>
						Скинути фільтри
					</Button>
				) : null}
			</div>
		</Card>
	)
}

export default ServicesFilters
