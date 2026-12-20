// External libraries
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Check, PawPrint, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'

// API & hooks
import { useDeletePet, useMyPets } from '@hooks/usePets.js'

// Constants, config & utils
import { getPetSpeciesTheme } from '@constants/pets.js'
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import PetFormModal from '@components/pets/PetFormModal.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function PetSelectAvatar({ pet }) {
	const [failedUrl, setFailedUrl] = useState(null)
	const resolvedUrl = getMediaUrl(pet?.photoUrl)
	const showPhoto = Boolean(resolvedUrl) && failedUrl !== resolvedUrl
	const speciesTheme = getPetSpeciesTheme(pet?.species)

	return (
		<div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface">
			{showPhoto ? (
				<img
					src={resolvedUrl}
					alt={pet?.name || 'Тварина'}
					onError={() => setFailedUrl(resolvedUrl)}
					className="h-full w-full object-cover"
				/>
			) : (
				<span className="flex h-full w-full items-center justify-center">
					<img
						src={speciesTheme.iconDataUri}
						alt=""
						aria-hidden="true"
						className="h-6 w-6"
					/>
				</span>
			)}
		</div>
	)
}

function PetStep({ selectedPetId, onSelect }) {
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingPet, setEditingPet] = useState(null)
	const [deletingPet, setDeletingPet] = useState(null)

	const {
		data: petsResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useMyPets({ page: 1, limit: 50, sortBy: 'name', sortOrder: 'asc' })

	const deletePetMutation = useDeletePet()
	const pets = petsResponse?.data?.pets ?? []

	const handleConfirmDelete = async () => {
		if (!deletingPet?.id) return

		try {
			const response = await deletePetMutation.mutateAsync(deletingPet.id)
			toast.success(response?.message || 'Улюбленця видалено')
			if (selectedPetId === deletingPet.id) {
				onSelect('')
			}
			setDeletingPet(null)
		} catch (deleteError) {
			const status = deleteError?.response?.status
			if (status === 409) {
				toast.error(
					'Неможливо видалити тварину, оскільки вона має привʼязані записи або медкартки.'
				)
			} else {
				toast.error(
					getErrorMessage(deleteError, 'Не вдалося видалити улюбленця.')
				)
			}
		}
	}

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="space-y-1">
					<h2 className="text-xl font-bold tracking-tight text-ink">
						4. Оберіть улюбленця
					</h2>
					<p className="text-sm text-ink-muted">
						Можна додати, відредагувати або видалити тварину прямо тут без втрати обраного слота.
					</p>
				</div>

				<Button
					size="sm"
					variant="outline"
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={() => {
						setEditingPet(null)
						setIsFormOpen(true)
					}}
				>
					Додати улюбленця
				</Button>
			</div>

			{isPending ? (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{['ps-1', 'ps-2'].map((key) => (
						<Card
							key={key}
							className="h-24 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список улюбленців.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Повторити
					</Button>
				</Card>
			) : pets.length === 0 ? (
				<EmptyState
					icon={PawPrint}
					title="У вас ще немає доданих улюбленців"
					description="Додайте тварину зараз — обрана послуга, лікар і час збережуться."
					actionLabel="Додати улюбленця"
					onAction={() => {
						setEditingPet(null)
						setIsFormOpen(true)
					}}
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{pets.map((pet) => {
						const isSelected = selectedPetId === pet.id

						return (
							<div
								key={pet.id}
								onClick={() => onSelect(pet.id)}
								role="button"
								tabIndex={0}
								aria-pressed={isSelected}
								onKeyDown={(event) => {
									if (event.key === 'Enter' || event.key === ' ') {
										event.preventDefault()
										onSelect(pet.id)
									}
								}}
								className={cn(
									'flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
									isSelected
										? 'border-primary bg-primary-soft/50 shadow-xs'
										: 'border-border-subtle bg-surface hover:border-border-strong hover:bg-subtle/40'
								)}
							>
								<div className="flex min-w-0 items-center gap-3">
									<PetSelectAvatar pet={pet} />
									<div className="min-w-0 space-y-1">
										<p className="truncate text-base font-bold text-ink">
											{pet.name}
										</p>
										<div className="flex flex-wrap items-center gap-1.5">
											<Badge
												variant="primary"
												size="sm"
											>
												{pet.species?.name || 'Тварина'}
											</Badge>
											{pet.breed ? (
												<span className="truncate text-xs text-ink-muted">
													{pet.breed}
												</span>
											) : null}
										</div>
									</div>
								</div>

								<div className="flex shrink-0 items-center gap-1">
									<button
										type="button"
										onClick={(event) => {
											event.stopPropagation()
											setEditingPet(pet)
											setIsFormOpen(true)
										}}
										aria-label={`Редагувати ${pet.name}`}
										className="cursor-pointer rounded-lg p-1.5 text-ink-muted transition hover:bg-subtle hover:text-ink"
									>
										<Pencil className="h-4 w-4" />
									</button>
									<button
										type="button"
										onClick={(event) => {
											event.stopPropagation()
											setDeletingPet(pet)
										}}
										aria-label={`Видалити ${pet.name}`}
										className="cursor-pointer rounded-lg p-1.5 text-ink-muted transition hover:bg-danger-soft hover:text-danger"
									>
										<Trash2 className="h-4 w-4" />
									</button>
									<span
										className={cn(
											'ml-1 flex h-6 w-6 items-center justify-center rounded-full border transition',
											isSelected
												? 'border-primary bg-primary text-primary-foreground'
												: 'border-border-strong bg-surface text-transparent'
										)}
									>
										<Check
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
									</span>
								</div>
							</div>
						)
					})}
				</div>
			)}

			<PetFormModal
				isOpen={isFormOpen}
				onClose={() => {
					setIsFormOpen(false)
					setEditingPet(null)
				}}
				pet={editingPet}
				onSaved={(savedPet) => {
					if (savedPet?.id && !editingPet) {
						onSelect(savedPet.id)
					}
				}}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingPet)}
				onClose={() => setDeletingPet(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити улюбленця?"
				description={`Ви впевнені, що хочете видалити профіль «${deletingPet?.name || ''}»?`}
				confirmText="Видалити"
				danger
				loading={deletePetMutation.isPending}
			/>
		</div>
	)
}

export default PetStep