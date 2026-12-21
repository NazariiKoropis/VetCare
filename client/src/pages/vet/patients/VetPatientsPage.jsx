// External libraries
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
	CalendarDays,
	Loader2,
	PawPrint,
	RotateCcw,
	Search,
	User,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { usePets } from '@hooks/usePets.js'
import { usePetSpecies } from '@hooks/usePetSpecies.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { getPetSpeciesTheme } from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate, formatFullName } from '@utils/formatters.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

const DEFAULT_PAGE_LIMIT = 6
const PAGE_LIMIT_OPTIONS = [6, 12, 24]

function PatientAvatar({ pet }) {
	const [failedUrl, setFailedUrl] = useState(null)
	const resolvedUrl = getMediaUrl(pet?.photoUrl)
	const showPhoto = Boolean(resolvedUrl) && failedUrl !== resolvedUrl
	const speciesTheme = getPetSpeciesTheme(pet?.species)

	return (
		<div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xs">
			{showPhoto ? (
				<img
					src={resolvedUrl}
					alt={pet?.name || 'Пацієнт'}
					loading="lazy"
					onError={() => setFailedUrl(resolvedUrl)}
					className="h-full w-full object-cover"
				/>
			) : (
				<span className="flex h-full w-full items-center justify-center bg-surface">
					<img
						src={speciesTheme.iconDataUri}
						alt=""
						aria-hidden="true"
						className="h-7 w-7"
					/>
				</span>
			)}
		</div>
	)
}

function VetPatientsPage() {
	const vetId = useAuthStore((state) => state.user?.id) || ''

	const [searchInput, setSearchInput] = useState('')
	const [speciesId, setSpeciesId] = useState('')
	const [onlyMyPatients, setOnlyMyPatients] = useState(true)
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(DEFAULT_PAGE_LIMIT)

	const debouncedSearch = useDebounce(searchInput, 250)

	const { data: speciesResponse } = usePetSpecies({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const {
		data: petsResponse,
		isPending,
		isFetching,
		isPlaceholderData,
		isError,
		error,
		refetch,
	} = usePets({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		speciesId: speciesId || undefined,
		vetId: onlyMyPatients && vetId ? vetId : undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const speciesOptions = (speciesResponse?.data?.petSpecies ?? []).map(
		(item) => ({
			value: item.id,
			label: item.name,
		})
	)

	const patients = petsResponse?.data?.pets ?? []
	const pagination = petsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const hasActiveFilters = Boolean(
		searchInput.trim() || speciesId || !onlyMyPatients
	)

	const handleResetFilters = () => {
		setSearchInput('')
		setSpeciesId('')
		setOnlyMyPatients(true)
		setPage(1)
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Пацієнти
					</h1>
					<p className="text-sm text-ink-muted">
						База пацієнтів з історією візитів і медичними протоколами.
					</p>
				</div>

				<div
					role="tablist"
					aria-label="Вибір пацієнтів"
					className="flex items-center gap-1.5"
				>
					<button
						type="button"
						role="tab"
						aria-selected={onlyMyPatients}
						onClick={() => {
							setOnlyMyPatients(true)
							setPage(1)
						}}
						className={cn(
							'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
							onlyMyPatients
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border-subtle bg-surface text-ink-muted hover:text-ink'
						)}
					>
						Мої пацієнти
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={!onlyMyPatients}
						onClick={() => {
							setOnlyMyPatients(false)
							setPage(1)
						}}
						className={cn(
							'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
							!onlyMyPatients
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border-subtle bg-surface text-ink-muted hover:text-ink'
						)}
					>
						Усі в клініці
					</button>
				</div>
			</div>

			{/* Filters */}
			<Card
				padding="md"
				className="space-y-3"
			>
				<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
					<div className="relative md:col-span-7">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							value={searchInput}
							onChange={(event) => {
								setSearchInput(event.target.value)
								setPage(1)
							}}
							placeholder="Пошук за кличкою, породою або власником..."
							aria-label="Пошук пацієнтів"
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => {
									setSearchInput('')
									setPage(1)
								}}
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

					<div className="md:col-span-5">
						<Select
							aria-label="Фільтр за видом тварини"
							placeholder="Усі види"
							options={speciesOptions}
							value={speciesId}
							onChange={(event) => {
								setSpeciesId(event.target.value)
								setPage(1)
							}}
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
						<span>
							Знайдено пацієнтів:{' '}
							<strong className="font-semibold text-ink">
								{pagination.total}
							</strong>
						</span>
						{isFetching && !isPending ? (
							<Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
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
								Скинути
							</Button>
						) : null}
						<PageSizeSelect
							value={limit}
							options={PAGE_LIMIT_OPTIONS}
							onChange={(nextLimit) => {
								setLimit(nextLimit)
								setPage(1)
							}}
						/>
					</div>
				</div>
			</Card>

			{/* Grid */}
			{isPending ? (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
					{['vp-1', 'vp-2', 'vp-3', 'vp-4', 'vp-5', 'vp-6'].map((key) => (
						<Card
							key={key}
							className="h-44 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити базу пацієнтів."
					onRetry={refetch}
				/>
			) : patients.length === 0 ? (
				<EmptyState
					icon={PawPrint}
					title={
						hasActiveFilters
							? 'Пацієнтів за цим фільтром не знайдено'
							: 'У вас ще немає пацієнтів'
					}
					description={
						hasActiveFilters
							? 'Спробуйте змінити пошуковий запит або скинути фільтри.'
							: 'Пацієнти зʼявляться автоматично після першого запису або перемкніть вкладку «Усі в клініці».'
					}
					actionLabel={hasActiveFilters ? 'Скинути фільтри' : undefined}
					onAction={hasActiveFilters ? handleResetFilters : undefined}
				/>
			) : (
				<div
					className={cn(
						'grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3',
						isPlaceholderData && isFetching && 'opacity-70'
					)}
				>
					{patients.map((pet) => {
						const detailPath = `${ROUTES.VET.PATIENTS}/${encodeURIComponent(pet.id)}`
						const speciesTheme = getPetSpeciesTheme(pet.species)
						const visitCount = pet._count?.appointments ?? 0

						return (
							<Card
								key={pet.id}
								padding="md"
								hover
								className="flex h-full flex-col gap-3"
							>
								<div className="flex items-start gap-3.5">
									<Link
										to={detailPath}
										className="shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
									>
										<PatientAvatar pet={pet} />
									</Link>

									<div className="min-w-0 flex-1 space-y-1">
										<h2 className="truncate text-base font-bold text-ink">
											<Link
												to={detailPath}
												className="transition-colors hover:text-primary"
											>
												{pet.name}
											</Link>
										</h2>
										<div className="flex flex-wrap items-center gap-1.5">
											<span
												className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium"
												style={{
													borderColor: `color-mix(in srgb, ${speciesTheme.accent} 32%, transparent)`,
													backgroundColor: `color-mix(in srgb, ${speciesTheme.accent} 10%, transparent)`,
													color: 'var(--text-primary)',
												}}
											>
												{pet.species?.name || speciesTheme.label}
											</span>
											{pet.breed ? (
												<span className="truncate text-xs text-ink-muted">
													{pet.breed}
												</span>
											) : null}
										</div>
									</div>
								</div>

								<div className="space-y-1 border-t border-border-subtle pt-3 text-xs text-ink-muted">
									<p className="inline-flex items-center gap-1.5 truncate">
										<User
											aria-hidden="true"
											className="h-3.5 w-3.5 shrink-0 text-ink-faint"
										/>
										{formatFullName(pet.owner, 'Клієнт')}
									</p>
									<div className="flex items-center justify-between gap-2 tabular-nums">
										<span className="inline-flex items-center gap-1.5">
											<CalendarDays
												aria-hidden="true"
												className="h-3.5 w-3.5 text-ink-faint"
											/>
											{pet.lastVisitDate ? formatDate(pet.lastVisitDate) : '—'}
										</span>
										<Badge
											variant="neutral"
											size="sm"
										>
											Візитів: {visitCount}
										</Badge>
									</div>
								</div>

								<div className="mt-auto pt-1">
									<Button
										type="link"
										to={detailPath}
										variant="outline"
										size="sm"
										className="w-full"
									>
										Історія пацієнта
									</Button>
								</div>
							</Card>
						)
					})}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={setPage}
				disabled={isFetching}
			/>
		</div>
	)
}

export default VetPatientsPage
