// External libraries
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2, Search, Tag, X } from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { isValidHexColor } from '@utils/color-badge.js'

const getOptionLabel = (option) => option?.name ?? option?.label ?? ''

function MultiSelect({
	options = [],
	selectedIds = [],
	onChange,
	onSearchChange,
	placeholder = 'Усі елементи',
	selectedLabel = (count) => `Обрано (${count})`,
	searchPlaceholder = 'Пошук...',
	loadingText = 'Завантаження...',
	emptyText = 'Список порожній',
	notFoundText = 'Нічого не знайдено',
	ariaLabel = 'Фільтр за списком',
	listboxLabel = 'Список опцій',
	icon: Icon = Tag,
	isLoading = false,
	isFetching = false,
	disabled = false,
	className,
}) {
	const listboxId = useId()
	const containerRef = useRef(null)
	const triggerRef = useRef(null)
	const searchInputRef = useRef(null)

	const [isOpen, setIsOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState('')
	const [activeIndex, setActiveIndex] = useState(0)

	const debouncedQuery = useDebounce(searchQuery, 250)
	const isAsyncSearch = typeof onSearchChange === 'function'

	useEffect(() => {
		if (!isAsyncSearch) return
		onSearchChange(debouncedQuery.trim())
	}, [debouncedQuery, isAsyncSearch, onSearchChange])

	const closeDropdown = () => {
		setIsOpen(false)
		setSearchQuery('')
		setActiveIndex(0)
		if (isAsyncSearch) {
			onSearchChange('')
		}
	}

	useEffect(() => {
		if (!isOpen) return undefined

		searchInputRef.current?.focus()

		const handleDocumentMouseDown = (event) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(event.target)
			) {
				setIsOpen(false)
				setSearchQuery('')
				setActiveIndex(0)
			}
		}

		const handleDocumentKeyDown = (event) => {
			if (event.key !== 'Escape') return
			event.preventDefault()
			event.stopPropagation()
			event.stopImmediatePropagation()
			setIsOpen(false)
			setSearchQuery('')
			setActiveIndex(0)
			triggerRef.current?.focus()
		}

		document.addEventListener('mousedown', handleDocumentMouseDown)
		document.addEventListener('keydown', handleDocumentKeyDown, true)

		return () => {
			document.removeEventListener('mousedown', handleDocumentMouseDown)
			document.removeEventListener('keydown', handleDocumentKeyDown, true)
		}
	}, [isOpen])

	const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
	const normalizedQuery = searchQuery.trim().toLowerCase()
	const filteredOptions = useMemo(() => {
		if (!normalizedQuery || isAsyncSearch) return options
		return options.filter((option) =>
			String(getOptionLabel(option)).toLowerCase().includes(normalizedQuery)
		)
	}, [isAsyncSearch, normalizedQuery, options])

	const resolvedActiveIndex =
		filteredOptions.length === 0
			? -1
			: activeIndex >= 0 && activeIndex < filteredOptions.length
				? activeIndex
				: 0

	const activeOptionDomId =
		isOpen && resolvedActiveIndex >= 0
			? `${listboxId}-opt-${resolvedActiveIndex}`
			: undefined

	useEffect(() => {
		if (!isOpen || !activeOptionDomId) return
		const el = document.getElementById(activeOptionDomId)
		el?.scrollIntoView({ block: 'nearest' })
	}, [activeOptionDomId, isOpen])

	const toggleDropdown = () => {
		if (disabled) return
		if (isOpen) {
			closeDropdown()
			return
		}
		setActiveIndex(0)
		setIsOpen(true)
	}

	const handleTriggerKeyDown = (event) => {
		if (disabled || isOpen) return
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault()
			setActiveIndex(0)
			setIsOpen(true)
		}
	}

	const handleToggleOption = (optionId) => {
		if (!optionId || !onChange) return
		if (selectedSet.has(optionId)) {
			onChange(selectedIds.filter((id) => id !== optionId))
			return
		}
		onChange([...selectedIds, optionId])
	}

	const handleSearchKeyDown = (event) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			if (filteredOptions.length > 0) {
				setActiveIndex((resolvedActiveIndex + 1) % filteredOptions.length)
			}
			return
		}

		if (event.key === 'ArrowUp') {
			event.preventDefault()
			if (filteredOptions.length > 0) {
				setActiveIndex(
					(resolvedActiveIndex - 1 + filteredOptions.length) %
						filteredOptions.length
				)
			}
			return
		}

		if (event.key === 'Enter') {
			event.preventDefault()
			event.stopPropagation()
			if (resolvedActiveIndex >= 0 && filteredOptions[resolvedActiveIndex]) {
				handleToggleOption(filteredOptions[resolvedActiveIndex].id)
			}
		}
	}

	const handleClearAll = () => {
		onChange?.([])
	}

	const triggerText =
		selectedIds.length > 0
			? typeof selectedLabel === 'function'
				? selectedLabel(selectedIds.length)
				: `${selectedLabel} (${selectedIds.length})`
			: placeholder

	return (
		<div
			ref={containerRef}
			className={cn('relative', className)}
		>
			<button
				ref={triggerRef}
				type="button"
				disabled={disabled}
				aria-haspopup="listbox"
				aria-expanded={isOpen}
				aria-controls={listboxId}
				aria-label={ariaLabel}
				onClick={toggleDropdown}
				onKeyDown={handleTriggerKeyDown}
				className={cn(
					'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 text-sm transition duration-150 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-65',
					selectedIds.length > 0
						? 'border-primary/45 text-ink hover:border-primary focus-visible:ring-primary/20'
						: 'border-border-subtle text-ink hover:border-border-strong focus-visible:border-primary focus-visible:ring-primary/20'
				)}
			>
				<span className="flex min-w-0 items-center gap-2">
					{Icon ? (
						<Icon
							aria-hidden="true"
							className={cn(
								'h-4 w-4 shrink-0',
								selectedIds.length > 0 ? 'text-primary' : 'text-ink-faint'
							)}
						/>
					) : null}
					<span
						className={cn(
							'truncate tabular-nums',
							selectedIds.length > 0 ? 'font-semibold text-ink' : 'text-ink'
						)}
					>
						{triggerText}
					</span>
				</span>

				<ChevronDown
					aria-hidden="true"
					className={cn(
						'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150',
						isOpen && 'rotate-180'
					)}
				/>
			</button>

			{isOpen ? (
				<div className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-border-subtle bg-elevated shadow-lg">
					<div className="border-b border-border-subtle p-2">
						<div className="relative">
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
							/>
							<input
								ref={searchInputRef}
								type="text"
								role="combobox"
								aria-expanded={isOpen}
								aria-controls={listboxId}
								aria-activedescendant={activeOptionDomId}
								aria-autocomplete="list"
								value={searchQuery}
								onChange={(event) => {
									setSearchQuery(event.target.value)
									setActiveIndex(0)
								}}
								onKeyDown={handleSearchKeyDown}
								placeholder={searchPlaceholder}
								aria-label={searchPlaceholder}
								className="h-9 w-full rounded-xl border border-border-subtle bg-surface pr-8 pl-8 text-sm text-ink placeholder:text-ink-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
							/>
							{isFetching ? (
								<Loader2
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-primary"
								/>
							) : searchQuery ? (
								<button
									type="button"
									onClick={() => {
										setSearchQuery('')
										setActiveIndex(0)
										searchInputRef.current?.focus()
									}}
									aria-label="Очистити пошук"
									className="absolute top-1/2 right-2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
								>
									<X
										aria-hidden="true"
										className="h-3.5 w-3.5"
									/>
								</button>
							) : null}
						</div>
					</div>

					<div
						id={listboxId}
						role="listbox"
						aria-multiselectable="true"
						aria-label={listboxLabel}
						className="max-h-60 overflow-y-auto p-1.5"
					>
						{isLoading && options.length === 0 ? (
							<p className="px-3 py-4 text-center text-xs text-ink-muted">
								{loadingText}
							</p>
						) : filteredOptions.length === 0 ? (
							<p className="px-3 py-4 text-center text-xs text-ink-muted">
								{options.length === 0 && !normalizedQuery
									? emptyText
									: notFoundText}
							</p>
						) : (
							<div className="space-y-0.5">
								{filteredOptions.map((option, idx) => {
									const isSelected = selectedSet.has(option.id)
									const isActive = resolvedActiveIndex === idx
									const hasHex = isValidHexColor(option.color)
									const label = getOptionLabel(option)

									return (
										<button
											id={`${listboxId}-opt-${idx}`}
											key={option.id}
											type="button"
											role="option"
											aria-selected={isSelected}
											onMouseEnter={() => setActiveIndex(idx)}
											onClick={() => handleToggleOption(option.id)}
											className={cn(
												'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
												isSelected
													? 'bg-primary-soft font-semibold text-ink'
													: isActive
														? 'bg-subtle text-ink'
														: 'text-ink hover:bg-subtle',
												isActive && 'ring-1 ring-primary/35'
											)}
										>
											<span
												aria-hidden="true"
												className={cn(
													'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
													isSelected
														? 'border-primary bg-primary text-primary-foreground'
														: 'border-border-strong bg-surface'
												)}
											>
												{isSelected ? <Check className="h-3 w-3" /> : null}
											</span>

											<span
												aria-hidden="true"
												className={cn(
													'h-2.5 w-2.5 shrink-0 rounded-full border border-black/15 dark:border-white/25',
													!hasHex && 'bg-primary'
												)}
												style={
													hasHex ? { backgroundColor: option.color } : undefined
												}
											/>

											<span className="min-w-0 flex-1 truncate">{label}</span>
										</button>
									)
								})}
							</div>
						)}
					</div>

					{selectedIds.length > 0 ? (
						<div className="flex items-center justify-between border-t border-border-subtle bg-subtle/60 px-3 py-2 text-xs">
							<span className="text-ink-muted tabular-nums">
								Обрано: {selectedIds.length}
							</span>
							<button
								type="button"
								onClick={handleClearAll}
								className="cursor-pointer font-semibold text-primary transition-colors hover:text-primary-hover focus:outline-none focus-visible:underline"
							>
								Очистити
							</button>
						</div>
					) : null}
				</div>
			) : null}
		</div>
	)
}

export default MultiSelect
