// External libraries
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
	CalendarDays,
	FileHeart,
	Loader2,
	Paperclip,
	PawPrint,
	RotateCcw,
	Search,
	Stethoscope,
	User,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useMedicalRecords } from '@hooks/useMedicalRecords.js'
import { useMyPets } from '@hooks/usePets.js'
import { useVet, useVets } from '@hooks/useVets.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate, formatVetName } from '@utils/formatters.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import SearchableSelect from '@ui/SearchableSelect.jsx'
import Select from '@ui/Select.jsx'

const DEFAULT_PAGE_LIMIT = 6
const PAGE_LIMIT_OPTIONS = [6, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)

function MedicalRecordsSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження медичних карток"
			className="grid grid-cols-1 gap-4 md:grid-cols-2"
		>
			{['mr-1', 'mr-2', 'mr-3', 'mr-4'].map((key) => (
				<Card
					key={key}
					className="h-44 animate-pulse bg-subtle/60"
				/>
			))}
		</div>
	)
}

function MedicalRecordsPage() {
	const [searchParams, setSearchParams] = useSearchParams()

	const urlSearch = searchParams.get('search') || ''
	const petId = searchParams.get('petId') || ''
	const vetId = searchParams.get('vetId') || ''
	const from = searchParams.get('from') || ''
	const to = searchParams.get('to') || ''
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState(urlSearch)
	const debouncedSearch = useDebounce(searchInput, 280)
	const [vetLookupQuery, setVetLookupQuery] = useState('')

	useEffect(() => {
		const trimmed = debouncedSearch.trim()
		if (trimmed === urlSearch) return

		setSearchParams(
			(prev) => {
				const next = new URLSearchParams(prev)
				if (trimmed) {
					next.set('search', trimmed)
				} else {
					next.delete('search')
				}
				next.set('page', '1')
				return next
			},
			{ replace: true }
		)
	}, [debouncedSearch, setSearchParams, urlSearch])

	const { data: petsResponse } = useMyPets({ page: 1, limit: 100 })
	const { data: vetsResponse, isFetching: isVetsFetching } = useVets({
		page: 1,
		limit: 50,
		search: vetLookupQuery || undefined,
	})
	const { data: selectedVetResponse } = useVet(vetId, {
		enabled: Boolean(vetId),
	})

	const petOptions = (petsResponse?.data?.pets ?? []).map((pet) => ({
		value: pet.id,
		label: pet.name,
	}))

	const vetOptions = (vetsResponse?.data?.vets ?? []).map((vet) => ({
		value: vet.userId || vet.id,
		label: formatVetName(vet),
		subtitle: vet.specialization,
	}))
	const selectedVetFallback = selectedVetResponse?.data?.vet
		? formatVetName(selectedVetResponse.data.vet)
		: ''

	const hasInvalidDateRange = Boolean(from && to && from > to)

	const {
		data: recordsResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = useMedicalRecords(
		{
			page,
			limit,
			search: urlSearch || undefined,
			petId: petId || undefined,
			vetId: vetId || undefined,
			from: !hasInvalidDateRange && from ? from : undefined,
			to: !hasInvalidDateRange && to ? to : undefined,
			sortBy: 'date',
			sortOrder: 'desc',
		},
		{ enabled: !hasInvalidDateRange }
	)

	const records = recordsResponse?.data?.medicalRecords ?? []
	const pagination = recordsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const hasActiveFilters = Boolean(urlSearch || petId || vetId || from || to)

	const updateParams = (updates) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			for (const [key, value] of Object.entries(updates)) {
				if (value === '' || value === null || value === undefined) {
					next.delete(key)
				} else {
					next.set(key, String(value))
				}
			}
			return next
		})
	}

	const handleResetFilters = () => {
		setSearchInput('')
		setSearchParams({ page: '1', limit: String(limit) })
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="space-y-1.5">
				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Медичні картки
				</h1>
				<p className="text-sm text-ink-muted">
					Електронні протоколи оглядів, діагнози, призначення та результати аналізів.
				</p>
			</div>

			{/* Filters card */}
			<Card
				padding="md"
				className="space-y-4"
			>
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
					<div className="relative xl:col-span-2">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							placeholder="Пошук за діагнозом або анамнезом..."
							aria-label="Пошук медичних карток"
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => setSearchInput('')}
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

					<Select
						aria-label="Фільтр за улюбленцем"
						placeholder="Усі улюбленці"
						options={petOptions}
						value={petId}
						onChange={(event) =>
							updateParams({ petId: event.target.value, page: 1 })
						}
					/>

					<SearchableSelect
						ariaLabel="Фільтр за лікарем"
						icon={Stethoscope}
						isFetching={isVetsFetching}
						onSearchChange={setVetLookupQuery}
						selectedLabelFallback={selectedVetFallback}
						emptyOptionLabel="Усі лікарі"
						placeholder="Усі лікарі"
						allowClear
						searchPlaceholder="Пошук лікаря за імʼям..."
						options={vetOptions}
						value={vetId}
						onChange={(nextVetId) =>
							updateParams({ vetId: nextVetId, page: 1 })
						}
					/>

					<div className="grid grid-cols-2 gap-2">
						<Input
							type="date"
							aria-label="Дата від"
							value={from}
							onChange={(event) =>
								updateParams({ from: event.target.value, page: 1 })
							}
						/>
						<Input
							type="date"
							aria-label="Дата до"
							value={to}
							onChange={(event) =>
								updateParams({ to: event.target.value, page: 1 })
							}
						/>
					</div>
				</div>

				{hasInvalidDateRange ? (
					<p
						role="alert"
						className="text-xs font-medium text-danger"
					>
						Початкова дата не може бути пізнішою за кінцеву.
					</p>
				) : null}

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Знайдено протоколів:{' '}
							<strong className="font-semibold text-ink">
								{hasInvalidDateRange ? 0 : pagination.total}
							</strong>
						</span>
						{isFetching && !isPending ? (
							<Loader2
								aria-label="Оновлення списку"
								className="h-3.5 w-3.5 animate-spin text-primary"
							/>
						) : null}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{hasActiveFilters ? (
							<Button
								variant="ghost"
								size="sm"
								leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
								onClick={handleResetFilters}
							>
								Скинути фільтри
							</Button>
						) : null}
						<PageSizeSelect
							value={limit}
							options={PAGE_LIMIT_OPTIONS}
							onChange={(nextLimit) =>
								updateParams({ limit: nextLimit, page: 1 })
							}
						/>
					</div>
				</div>
			</Card>

			{/* List */}
			{hasInvalidDateRange ? null : isPending ? (
				<MedicalRecordsSkeleton />
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити медичні картки."
					onRetry={refetch}
				/>
			) : records.length === 0 ? (
				<EmptyState
					icon={FileHeart}
					title={
						hasActiveFilters
							? 'За обраними фільтрами нічого не знайдено'
							: 'Медичних протоколів ще немає'
					}
					description={
						hasActiveFilters
							? 'Спробуйте змінити критерії пошуку або скинути фільтри.'
							: 'Після завершених прийомів тут зʼявляться висновки лікарів і файли.'
					}
					actionLabel={hasActiveFilters ? 'Скинути фільтри' : undefined}
					onAction={hasActiveFilters ? handleResetFilters : undefined}
				/>
			) : (
				<div
					className={cn(
						'grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2',
						isPlaceholderData && isFetching && 'opacity-70'
					)}
				>
					{records.map((record) => {
						const recordUrl = `${ROUTES.CLIENT.MEDICAL_CARDS}/${encodeURIComponent(record.id)}`
						const attachmentsCount = Array.isArray(record.attachments)
							? record.attachments.length
							: 0
						const visitDate = record.appointment?.date || record.createdAt

						return (
							<Card
								key={record.id}
								padding="md"
								hover
								className="flex h-full flex-col gap-3"
							>
								<div className="flex items-start justify-between gap-3">
									<div className="min-w-0 space-y-1.5">
										<h2 className="text-base font-bold leading-snug text-ink">
											<Link
												to={recordUrl}
												className="transition-colors hover:text-primary focus:outline-none focus-visible:underline"
											>
												{record.diagnosis || 'Протокол огляду'}
											</Link>
										</h2>
										<div className="flex flex-wrap items-center gap-1.5">
											{record.pet?.name ? (
												<Badge
													variant="primary"
													size="sm"
												>
													<PawPrint
														aria-hidden="true"
														className="mr-1 h-3 w-3"
													/>
													{record.pet.name}
												</Badge>
											) : null}
											{attachmentsCount > 0 ? (
												<Badge
													variant="neutral"
													size="sm"
												>
													<Paperclip
														aria-hidden="true"
														className="mr-1 h-3 w-3"
													/>
													{attachmentsCount}
												</Badge>
											) : null}
										</div>
									</div>

									<span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-faint tabular-nums">
										<CalendarDays
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
										{formatDate(visitDate)}
									</span>
								</div>

								{record.treatmentPlan || record.anamnesis ? (
									<p className="flex-1 text-sm leading-relaxed text-ink-muted line-clamp-2">
										{record.treatmentPlan || record.anamnesis}
									</p>
								) : null}

								<div className="mt-auto flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
									<span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
										<User
											aria-hidden="true"
											className="h-3.5 w-3.5 text-ink-faint"
										/>
										{formatVetName(record.vet)}
									</span>
									<Button
										type="link"
										to={recordUrl}
										size="sm"
										variant="ghost"
										className="text-primary"
									>
										Відкрити картку
									</Button>
								</div>
							</Card>
						)
					})}
				</div>
			)}

			{!hasInvalidDateRange ? (
				<Pagination
					page={pagination.page}
					totalPages={pagination.totalPages}
					onPageChange={(nextPage) => updateParams({ page: nextPage })}
					disabled={isFetching}
				/>
			) : null}
		</div>
	)
}

export default MedicalRecordsPage