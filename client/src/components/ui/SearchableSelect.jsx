// External libraries
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'

function SearchableSelect({
	id,
	options = [],
	value = '',
	onChange,
	onSearchChange,
	selectedLabelFallback = '',
	label,
	error,
	required = false,
	placeholder = 'Оберіть зі списку',
	emptyOptionLabel,
	allowClear = false,
	searchPlaceholder = 'Пошук за назвою...',
	loadingText = 'Завантаження...',
	emptyText = 'Список порожній',
	notFoundText = 'Нічого не знайдено',
	ariaLabel,
	listboxLabel = 'Список опцій',
	icon: Icon,
	isLoading = false,
	isFetching = false,
	disabled = false,
	className,
	containerClassName,
}) {
	const generatedId = useId()
	const triggerId = id || `${generatedId}-trigger`
	const listboxId = `${generatedId}-listbox`
	const errorId = `${generatedId}-error`

	const containerRef = useRef(null)
	const triggerRef = useRef(null)
	const searchInputRef = useRef(null)

	const [isOpen, setIsOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState('')
	const [activeIndex, setActiveIndex] = useState(0)
	const [cachedSelected, setCachedSelected] = useState(null)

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

	const liveMatch = useMemo(
		() => options.find((opt) => String(opt.value) === String(value)) || null,
		[options, value]
	)

	const selectedOption = useMemo(() => {
		if (!value) return null
		if (liveMatch) return liveMatch
		if (cachedSelected && String(cachedSelected.value) === String(value)) {
			return cachedSelected
		}
		if (selectedLabelFallback) {
			return { value, label: selectedLabelFallback }
		}
		return null
	}, [cachedSelected, liveMatch, selectedLabelFallback, value])

	const normalizedQuery = searchQuery.trim().toLowerCase()
	const filteredOptions = useMemo(() => {
		if (!normalizedQuery || isAsyncSearch) return options
		return options.filter((option) => {
			const optLabel = String(option.label ?? '').toLowerCase()
			const optSubtitle = String(option.subtitle ?? '').toLowerCase()
			return (
				optLabel.includes(normalizedQuery) ||
				optSubtitle.includes(normalizedQuery)
			)
		})
	}, [isAsyncSearch, normalizedQuery, options])

	const showEmptyOption = Boolean(emptyOptionLabel && !normalizedQuery)
	const navigableItems = useMemo(() => {
		const list = showEmptyOption ? [{ __isEmptyOption: true }] : []
		for (const option of filteredOptions) {
			list.push(option)
		}
		return list
	}, [filteredOptions, showEmptyOption])

	const resolvedActiveIndex =
		navigableItems.length === 0
			? -1
			: activeIndex >= 0 && activeIndex < navigableItems.length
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

	const handleSelect = (nextOptionOrEmpty) => {
		if (!nextOptionOrEmpty) {
			setCachedSelected(null)
			onChange?.('')
		} else {
			setCachedSelected(nextOptionOrEmpty)
			onChange?.(nextOptionOrEmpty.value)
		}
		closeDropdown()
		triggerRef.current?.focus()
	}

	const handleSearchKeyDown = (event) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			if (navigableItems.length > 0) {
				setActiveIndex((resolvedActiveIndex + 1) % navigableItems.length)
			}
			return
		}

		if (event.key === 'ArrowUp') {
			event.preventDefault()
			if (navigableItems.length > 0) {
				setActiveIndex(
					(resolvedActiveIndex - 1 + navigableItems.length) %
						navigableItems.length
				)
			}
			return
		}

		if (event.key === 'Enter') {
			event.preventDefault()
			event.stopPropagation()
			if (resolvedActiveIndex >= 0 && navigableItems[resolvedActiveIndex]) {
				const target = navigableItems[resolvedActiveIndex]
				handleSelect(target.__isEmptyOption ? null : target)
			}
		}
	}

	const handleClear = (event) => {
		event.stopPropagation()
		setCachedSelected(null)
		onChange?.('')
		setSearchQuery('')
		setActiveIndex(0)
		triggerRef.current?.focus()
	}

	const hasValue = Boolean(value) && Boolean(selectedOption)
	const displayLabel = hasValue
		? selectedOption.label
		: emptyOptionLabel || placeholder

	return (
		<div
			ref={containerRef}
			className={cn('relative flex flex-col gap-1.5', containerClassName)}
		>
			{label ? (
				<label
					htmlFor={triggerId}
					className="text-sm font-medium text-ink"
				>
					{label}
					{required ? (
						<span
							aria-hidden="true"
							className="ml-1 text-accent"
						>
							*
						</span>
					) : null}
				</label>
			) : null}

			<div className="relative">
				<button
					ref={triggerRef}
					id={triggerId}
					type="button"
					disabled={disabled}
					aria-haspopup="listbox"
					aria-expanded={isOpen}
					aria-controls={listboxId}
					aria-invalid={Boolean(error)}
					aria-describedby={error ? errorId : undefined}
					aria-label={ariaLabel || label || placeholder}
					onClick={toggleDropdown}
					onKeyDown={handleTriggerKeyDown}
					className={cn(
						'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 text-left text-sm transition duration-150 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-65',
						error
							? 'border-danger focus-visible:border-danger focus-visible:ring-danger/20'
							: 'border-border-subtle hover:border-border-strong focus-visible:border-primary focus-visible:ring-primary/20',
						allowClear && hasValue && !disabled ? 'pr-14' : 'pr-9',
						className
					)}
				>
					<span className="flex min-w-0 items-center gap-2">
						{Icon ? (
							<Icon
								aria-hidden="true"
								className={cn(
									'h-4 w-4 shrink-0',
									hasValue ? 'text-primary' : 'text-ink-faint'
								)}
							/>
						) : null}
						<span
							className={cn(
								'truncate',
								hasValue ? 'font-medium text-ink' : 'text-ink-muted'
							)}
						>
							{displayLabel}
						</span>
					</span>
				</button>

				{allowClear && hasValue && !disabled ? (
					<button
						type="button"
						onClick={handleClear}
						aria-label="Очистити вибір"
						className="absolute top-1/2 right-8 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
					>
						<X
							aria-hidden="true"
							className="h-3.5 w-3.5"
						/>
					</button>
				) : null}

				<ChevronDown
					aria-hidden="true"
					className={cn(
						'pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-muted transition-transform duration-150',
						isOpen && 'rotate-180'
					)}
				/>

				{isOpen ? (
					<div className="absolute top-full right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl border border-border-subtle bg-elevated shadow-lg">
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
							aria-label={listboxLabel}
							className="max-h-60 overflow-y-auto p-1.5"
						>
							{showEmptyOption ? (
								<button
									id={`${listboxId}-opt-0`}
									type="button"
									role="option"
									aria-selected={!value}
									onMouseEnter={() => setActiveIndex(0)}
									onClick={() => handleSelect(null)}
									className={cn(
										'mb-0.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
										!value
											? 'bg-primary-soft font-semibold text-ink'
											: resolvedActiveIndex === 0
												? 'bg-subtle text-ink'
												: 'text-ink-muted hover:bg-subtle hover:text-ink',
										resolvedActiveIndex === 0 && 'ring-1 ring-primary/35'
									)}
								>
									<span className="truncate">{emptyOptionLabel}</span>
									{!value ? (
										<Check
											aria-hidden="true"
											className="h-4 w-4 shrink-0 text-primary"
										/>
									) : null}
								</button>
							) : null}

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
										const navIndex = showEmptyOption ? idx + 1 : idx
										const isSelected = String(option.value) === String(value)
										const isActive = resolvedActiveIndex === navIndex

										return (
											<button
												id={`${listboxId}-opt-${navIndex}`}
												key={option.value}
												type="button"
												role="option"
												aria-selected={isSelected}
												onMouseEnter={() => setActiveIndex(navIndex)}
												onClick={() => handleSelect(option)}
												className={cn(
													'flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
													isSelected
														? 'bg-primary-soft font-semibold text-ink'
														: isActive
															? 'bg-subtle text-ink'
															: 'text-ink hover:bg-subtle',
													isActive && 'ring-1 ring-primary/35'
												)}
											>
												<span className="min-w-0 flex-1">
													<span className="block truncate">{option.label}</span>
													{option.subtitle ? (
														<span className="block truncate text-xs font-normal text-ink-muted">
															{option.subtitle}
														</span>
													) : null}
												</span>
												{isSelected ? (
													<Check
														aria-hidden="true"
														className="h-4 w-4 shrink-0 text-primary"
													/>
												) : null}
											</button>
										)
									})}
								</div>
							)}
						</div>
					</div>
				) : null}
			</div>

			{error ? (
				<p
					id={errorId}
					role="alert"
					className="text-xs font-medium text-danger"
				>
					{error}
				</p>
			) : null}
		</div>
	)
}

export default SearchableSelect
