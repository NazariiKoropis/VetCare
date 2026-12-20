// External libraries
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
	CalendarClock,
	Pencil,
	Plus,
	RefreshCw,
	Search,
	Star,
	Stethoscope,
	Trash2,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useDeleteVet, useVets } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import VetFormModal from '@pages/admin/vets/sections/VetFormModal.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Pagination from '@ui/Pagination.jsx'

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

const getVetInitials = (vet) =>
	`${vet?.user?.firstName?.[0] || ''}${vet?.user?.lastName?.[0] || ''}`.toUpperCase() ||
	'ВЛ'

function VetAvatar({ vet }) {
	const [failedUrl, setFailedUrl] = useState(null)
	const resolvedUrl = getMediaUrl(vet?.photoUrl)
	const showPhoto = Boolean(resolvedUrl) && failedUrl !== resolvedUrl

	return (
		<div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-subtle">
			{showPhoto ? (
				<img
					src={resolvedUrl}
					alt={getVetName(vet)}
					onError={() => setFailedUrl(resolvedUrl)}
					className="h-full w-full object-cover"
				/>
			) : (
				<span className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
					{getVetInitials(vet)}
				</span>
			)}
		</div>
	)
}

function AdminVetsPage() {
	const currentUserId = useAuthStore((state) => state.user?.id)
	const [searchInput, setSearchInput] = useState('')
	const [page, setPage] = useState(1)
	const [editingVet, setEditingVet] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingVet, setDeletingVet] = useState(null)

	const debouncedSearch = useDebounce(searchInput, 250)

	const {
		data: vetsResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useVets({
		page,
		limit: 12,
		search: debouncedSearch.trim() || undefined,
	})

	const deleteMutation = useDeleteVet()
	const vets = vetsResponse?.data?.vets ?? []
	const pagination = vetsResponse?.data?.pagination ?? { page: 1, totalPages: 1 }

	const handleConfirmDelete = async () => {
		const vetId = deletingVet?.userId || deletingVet?.id
		if (!vetId) return
		try {
			const response = await deleteMutation.mutateAsync(vetId)
			toast.success(response?.message || 'Лікаря видалено')
			setDeletingVet(null)
		} catch (err) {
			if (err?.response?.status === 409) {
				toast.error(
					'Неможливо видалити лікаря, який має повʼязані прийоми або медичні протоколи.'
				)
			} else {
				toast.error(getErrorMessage(err, 'Не вдалося видалити лікаря.'))
			}
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Ветеринари
					</h1>
					<p className="text-sm text-ink-muted">
						Реєстрація лікарів, редагування профілів, привʼязка послуг і тегів.
					</p>
				</div>

				<Button
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={() => {
						setEditingVet(null)
						setIsModalOpen(true)
					}}
				>
					Додати лікаря
				</Button>
			</div>

			<div className="relative max-w-md">
				<Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
				<Input
					placeholder="Пошук за імʼям або спеціалізацією..."
					value={searchInput}
					onChange={(e) => {
						setSearchInput(e.target.value)
						setPage(1)
					}}
					className="pl-10 pr-9"
				/>
				{searchInput ? (
					<button
						type="button"
						onClick={() => {
							setSearchInput('')
							setPage(1)
						}}
						aria-label="Очистити"
						className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-ink-faint hover:text-ink"
					>
						<X className="h-3.5 w-3.5" />
					</button>
				) : null}
			</div>

			{isPending ? (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{['av-1', 'av-2', 'av-3', 'av-4'].map((key) => (
						<Card key={key} className="h-40 animate-pulse bg-subtle/60" />
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список лікарів.')}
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
			) : vets.length === 0 ? (
				<EmptyState
					icon={Stethoscope}
					title="Ветеринарів не знайдено"
					description="Додайте першого лікаря або змініть пошуковий запит."
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{vets.map((vet) => {
						const vetId = vet.userId || vet.id
						const isSelf = Boolean(currentUserId && vetId === currentUserId)
						const rating = Number(vet.avgRating || vet.rating || 0)

						return (
							<Card key={vetId} padding="md" className="flex flex-col gap-3">
								<div className="flex items-start gap-3.5">
									<VetAvatar vet={vet} />
									<div className="min-w-0 flex-1 space-y-1">
										<h2 className="truncate text-base font-bold text-ink">
											{getVetName(vet)}
										</h2>
										<p className="truncate text-xs text-ink-muted">
											{vet.specialization}
										</p>
										<div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
											<span className="inline-flex items-center gap-1 font-semibold text-ink">
												<Star className="h-3.5 w-3.5 fill-accent text-accent" />
												{rating > 0 ? rating.toFixed(1) : 'Новий'}
											</span>
											<Badge variant="neutral" size="sm">
												Послуг: {vet.services?.length ?? 0}
											</Badge>
											<Badge variant="neutral" size="sm">
												Тегів: {vet.tags?.length ?? 0}
											</Badge>
										</div>
									</div>
								</div>

								<div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
									<Button
										type="link"
										to={`${ROUTES.ADMIN.SCHEDULES}?vetId=${encodeURIComponent(vetId)}`}
										variant="ghost"
										size="sm"
										leftIcon={<CalendarClock className="h-4 w-4" />}
										className="text-primary"
									>
										Графік
									</Button>

									<div className="flex items-center gap-1">
										<Button
											size="sm"
											variant="outline"
											leftIcon={<Pencil className="h-3.5 w-3.5" />}
											onClick={() => {
												setEditingVet(vet)
												setIsModalOpen(true)
											}}
										>
											Редагувати
										</Button>
										<Button
											size="sm"
											variant="ghost"
											disabled={isSelf}
											title={
												isSelf
													? 'Неможливо видалити власний акаунт'
													: undefined
											}
											aria-label={`Видалити ${getVetName(vet)}`}
											onClick={() => setDeletingVet(vet)}
											className="text-danger hover:bg-danger-soft hover:text-danger"
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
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
			/>

			<VetFormModal
				isOpen={isModalOpen}
				onClose={() => {
					setIsModalOpen(false)
					setEditingVet(null)
				}}
				vet={editingVet}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingVet)}
				onClose={() => setDeletingVet(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити ветеринара?"
				description={`Ви впевнені, що хочете видалити профіль лікаря «${getVetName(deletingVet)}»?`}
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default AdminVetsPage