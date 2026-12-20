// External libraries
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	Loader2,
	PawPrint,
	Plus,
	RefreshCw,
	RotateCcw,
	Search,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { usePetSpecies } from '@hooks/usePetSpecies.js'
import { useDeletePet, useMyPets } from '@hooks/usePets.js'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import PetCard from '@components/pets/PetCard.jsx'
import PetFormModal from '@components/pets/PetFormModal.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

const DEFAULT_PAGE_LIMIT = 6
const PAGE_LIMIT_OPTIONS = [6, 12, 24]
const VALID_PAGE_LIMITS = new Set(PAGE_LIMIT_OPTIONS)
const SKELETON_ITEMS = Array.from({ length: 6 }, (_, idx) => `pet-skel-${idx}`)

function PetsGridSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження списку тварин"
			className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
		>
			{SKELETON_ITEMS.map((key) => (
				<Card
					key={key}
					className="flex h-48 flex-col justify-between animate-pulse"
				>
					<div className="flex items-start gap-3.5">
						<div className="h-16 w-16 shrink-0 rounded-2xl bg-subtle" />
						<div className="flex-1 space-y-2">
							<div className="h-5 w-2/3 rounded bg-subtle" />
							<div className="h-5 w-20 rounded-full bg-subtle" />
						</div>
					</div>
					<div className="h-9 w-full rounded-xl bg-subtle" />
				</Card>
			))}
		</div>
	)
}

function MyPetsPage() {
	const navigate = useNavigate()
	const [searchParams, setSearchParams] = useSearchParams()

	const urlSearch = searchParams.get('search') || ''
	const speciesId = searchParams.get('speciesId') || ''
	const page = Math.max(1, Number(searchParams.get('page')) || 1)
	const rawLimit = Number(searchParams.get('limit'))
	const limit = VALID_PAGE_LIMITS.has(rawLimit) ? rawLimit : DEFAULT_PAGE_LIMIT

	const [searchInput, setSearchInput] = useState(urlSearch)
	const debouncedSearch = useDebounce(searchInput, 280)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingPet, setEditingPet] = useState(null)
	const [deletingPet, setDeletingPet] = useState(null)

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
	} = useMyPets({
		page,
		limit,
		search: urlSearch || undefined,
		speciesId: speciesId || undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const deletePetMutation = useDeletePet()

	const speciesList = speciesResponse?.data?.petSpecies ?? []
	const speciesOptions = speciesList.map((item) => ({
		value: item.id,
		label: item.name,
	}))

	const pets = petsResponse?.data?.pets ?? []
	const pagination = petsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const hasAnyActiveFilter = Boolean(
		searchInput.trim() || urlSearch || speciesId
	)

	const handleSpeciesChange = (event) => {
		const nextSpeciesId = event.target.value
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (nextSpeciesId) {
				next.set('speciesId', nextSpeciesId)
			} else {
				next.delete('speciesId')
			}
			next.set('page', '1')
			return next
		})
	}

	const handleLimitChange = (nextLimit) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			if (!VALID_PAGE_LIMITS.has(nextLimit) || nextLimit === DEFAULT_PAGE_LIMIT) {
				next.delete('limit')
			} else {
				next.set('limit', String(nextLimit))
			}
			next.set('page', '1')
			return next
		})
	}

	const handlePageChange = (nextPage) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev)
			next.set('page', String(nextPage))
			return next
		})
	}

	const handleResetFilters = () => {
		setSearchInput('')
		setSearchParams({})
	}

	const handleOpenCreate = () => {
		setEditingPet(null)
		setIsFormOpen(true)
	}

	const handleOpenEdit = (pet) => {
		setEditingPet(pet)
		setIsFormOpen(true)
	}

	const handleBookPet = (pet) => {
		useBookingStore.getState().prefillBooking({ petId: pet.id })
		navigate(`${ROUTES.CLIENT.BOOKING}?petId=${encodeURIComponent(pet.id)}`)
	}

	const handleConfirmDelete = async () => {
		if (!deletingPet?.id) return

		try {
			await deletePetMutation.mutateAsync(deletingPet.id)
			toast.success(`Профіль «${deletingPet.name}» видалено`)
			setDeletingPet(null)
		} catch (deleteError) {
			const status = deleteError?.response?.status
			const fallback =
				status === 409
					? 'Неможливо видалити улюбленця, оскільки з ним повʼязані записи або медкартки.'
					: 'Не вдалося видалити профіль тварини.'
			toast.error(getErrorMessage(deleteError, fallback))
			if (status === 409) {
				setDeletingPet(null)
			}
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Мої улюбленці
					</h1>
					<p className="mt-1.5 text-sm text-ink-muted sm:text-base">
						Керуйте профілями тварин, переглядайте історію оглядів та швидко
						записуйте на прийом.
					</p>
				</div>

				<Button
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={handleOpenCreate}
					className="w-full sm:w-auto"
				>
					Додати улюбленця
				</Button>
			</div>

			{/* Filters */}
			<Card
				padding="md"
				className="space-y-4"
			>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
					<div className="relative sm:col-span-7">
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint"
						/>
						<Input
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							placeholder="Пошук за кличкою або породою..."
							aria-label="Пошук улюбленця"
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

					<div className="sm:col-span-5">
						<Select
							aria-label="Фільтр за видом тварини"
							placeholder="Усі види"
							value={speciesId}
							onChange={handleSpeciesChange}
							options={speciesOptions}
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-sm">
					<span className="inline-flex items-center gap-1.5 text-ink-muted tabular-nums">
						Усього: <strong className="text-ink">{pagination.total}</strong>
						{isFetching && isPlaceholderData ? (
							<Loader2
								aria-label="Оновлення списку"
								className="h-3.5 w-3.5 animate-spin text-primary"
							/>
						) : null}
					</span>

					<div className="flex flex-wrap items-center gap-3">
						{hasAnyActiveFilter ? (
							<button
								type="button"
								onClick={handleResetFilters}
								className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-ink-muted transition-colors hover:text-primary"
							>
								<RotateCcw
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
								<span>Скинути</span>
							</button>
						) : null}

						<PageSizeSelect
							ariaLabel="Кількість тварин на сторінці"
							value={limit}
							onChange={handleLimitChange}
							options={PAGE_LIMIT_OPTIONS}
						/>
					</div>
				</div>
			</Card>

			{/* Grid */}
			{isPending ? (
				<PetsGridSkeleton />
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список тварин.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Спробувати ще раз
					</Button>
				</Card>
			) : pets.length === 0 ? (
				<EmptyState
					icon={PawPrint}
					title={
						hasAnyActiveFilter
							? 'Улюбленців за вашим запитом не знайдено'
							: 'У вас ще немає доданих улюбленців'
					}
					description={
						hasAnyActiveFilter
							? 'Спробуйте змінити пошук або скинути фільтр за видом.'
							: 'Додайте першого улюбленця, щоб швидко записуватися на прийом онлайн.'
					}
					actionLabel={
						hasAnyActiveFilter ? 'Скинути фільтри' : 'Додати улюбленця'
					}
					onAction={hasAnyActiveFilter ? handleResetFilters : handleOpenCreate}
				/>
			) : (
				<>
					<div
						className={cn(
							'grid grid-cols-1 gap-4 transition-opacity duration-150 md:grid-cols-2 xl:grid-cols-3',
							isPlaceholderData && 'opacity-65'
						)}
					>
						{pets.map((pet) => (
							<PetCard
								key={pet.id}
								pet={pet}
								onEdit={handleOpenEdit}
								onDelete={setDeletingPet}
								onBook={handleBookPet}
							/>
						))}
					</div>

					{pagination.totalPages > 1 ? (
						<div className="pt-4">
							<Pagination
								page={pagination.page}
								totalPages={pagination.totalPages}
								disabled={isPlaceholderData}
								onPageChange={handlePageChange}
							/>
						</div>
					) : null}
				</>
			)}

			<PetFormModal
				isOpen={isFormOpen}
				onClose={() => {
					setIsFormOpen(false)
					setEditingPet(null)
				}}
				pet={editingPet}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingPet)}
				onClose={() => setDeletingPet(null)}
				title={`Видалити «${deletingPet?.name || 'тварину'}»?`}
				description="Профіль тварини буде видалено без можливості відновлення. Якщо до тварини привʼязані записи або медкартки, сервер заборонить видалення."
				confirmText="Видалити"
				danger
				loading={deletePetMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	)
}

export default MyPetsPage
