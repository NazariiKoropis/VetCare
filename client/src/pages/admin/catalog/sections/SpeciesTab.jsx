// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, Pencil, Plus, Trash2 } from 'lucide-react'

// API & hooks
import {
	useCreatePetSpecies,
	useDeletePetSpecies,
	usePetSpecies,
	useUpdatePetSpecies,
} from '@hooks/usePetSpecies.js'

// State & schemas
import {
	createPetSpeciesSchema,
	updatePetSpeciesSchema,
} from '@schemas/pet-species.schema.js'

// Constants, config & utils
import { getPetSpeciesTheme } from '@constants/pets.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'

function SpeciesFormModal({ isOpen, onClose, species }) {
	const isEdit = Boolean(species?.id)
	const [serverError, setServerError] = useState('')
	const createMutation = useCreatePetSpecies()
	const updateMutation = useUpdatePetSpecies()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(
			isEdit ? updatePetSpeciesSchema : createPetSpeciesSchema
		),
		defaultValues: {
			code: species?.code || '',
			name: species?.name || '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')
		try {
			const response = isEdit
				? await updateMutation.mutateAsync({ id: species.id, payload: values })
				: await createMutation.mutateAsync(values)
			toast.success(
				response?.message || (isEdit ? 'Вид оновлено' : 'Вид створено')
			)
			onClose?.()
		} catch (err) {
			applyServerFieldErrors(err, setError)
			setServerError(getErrorMessage(err, 'Не вдалося зберегти вид тварини.'))
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !isSaving && onClose?.()}
			title={isEdit ? 'Редагувати вид тварини' : 'Новий вид тварини'}
			size="sm"
			footer={
				<>
					<Button variant="outline" onClick={onClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-species-form" loading={isSaving}>
						{isEdit ? 'Зберегти' : 'Створити'}
					</Button>
				</>
			}
		>
			<form
				id="admin-species-form"
				onSubmit={handleSubmit(onSubmit)}
				noValidate
				className="space-y-4"
			>
				{serverError ? (
					<div
						role="alert"
						className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
					>
						<AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
						<span>{serverError}</span>
					</div>
				) : null}

				<Input
					label="Код виду (латиницею)"
					placeholder="напр. chinchilla"
					required
					disabled={species?.code === 'other'}
					error={errors.code?.message}
					{...register('code')}
				/>

				<Input
					label="Назва виду"
					placeholder="напр. Шиншила"
					required
					error={errors.name?.message}
					{...register('name')}
				/>
			</form>
		</Modal>
	)
}

function SpeciesTab() {
	const [editingSpecies, setEditingSpecies] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingSpecies, setDeletingSpecies] = useState(null)

	const { data: speciesResponse, isPending } = usePetSpecies({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const deleteMutation = useDeletePetSpecies()
	const speciesList = speciesResponse?.data?.petSpecies ?? []

	const handleConfirmDelete = async () => {
		if (!deletingSpecies?.id) return
		try {
			const response = await deleteMutation.mutateAsync(deletingSpecies.id)
			toast.success(response?.message || 'Вид видалено')
			setDeletingSpecies(null)
		} catch (err) {
			if (err?.response?.status === 409) {
				toast.error('Неможливо видалити вид, до якого привʼязані тварини.')
			} else {
				toast.error(getErrorMessage(err, 'Не вдалося видалити вид.'))
			}
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm text-ink-muted tabular-nums">
					Усього видів: <strong className="text-ink">{speciesList.length}</strong>
				</p>
				<Button
					size="sm"
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={() => {
						setEditingSpecies(null)
						setIsModalOpen(true)
					}}
				>
					Додати вид
				</Button>
			</div>

			{isPending ? (
				<Card className="h-40 animate-pulse bg-subtle/60" />
			) : speciesList.length === 0 ? (
				<EmptyState
					title="Видів тварин немає"
					description="Додайте перший вид тварин до довідника."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{speciesList.map((sp) => {
						const theme = getPetSpeciesTheme(sp)
						const isProtectedFallback = sp.code === 'other'

						return (
							<Card
								key={sp.id}
								padding="md"
								className="flex items-center justify-between gap-3"
							>
								<div className="flex min-w-0 items-center gap-3">
									<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-subtle/60">
										<img
											src={theme.iconDataUri}
											alt=""
											aria-hidden="true"
											className="h-6 w-6"
										/>
									</span>
									<div className="min-w-0 space-y-1">
										<p className="truncate text-sm font-bold text-ink">
											{sp.name}
										</p>
										<div className="flex flex-wrap items-center gap-1.5">
											<span className="text-[11px] font-medium text-ink-faint">
												{sp.code}
											</span>
											<Badge variant="neutral" size="sm">
												Тварин: {sp._count?.pets ?? 0}
											</Badge>
											{isProtectedFallback ? (
												<Badge variant="primary" size="sm">
													Fallback
												</Badge>
											) : null}
										</div>
									</div>
								</div>

								<div className="flex shrink-0 items-center gap-1">
									<Button
										size="sm"
										variant="ghost"
										aria-label={`Редагувати ${sp.name}`}
										onClick={() => {
											setEditingSpecies(sp)
											setIsModalOpen(true)
										}}
									>
										<Pencil className="h-4 w-4" />
									</Button>
									<Button
										size="sm"
										variant="ghost"
										disabled={isProtectedFallback}
										title={
											isProtectedFallback
												? 'Базовий вид other не можна видаляти'
												: undefined
										}
										aria-label={`Видалити ${sp.name}`}
										onClick={() => setDeletingSpecies(sp)}
										className="text-danger hover:bg-danger-soft hover:text-danger"
									>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</Card>
						)
					})}
				</div>
			)}

			{isModalOpen ? (
				<SpeciesFormModal
					isOpen={isModalOpen}
					onClose={() => {
						setIsModalOpen(false)
						setEditingSpecies(null)
					}}
					species={editingSpecies}
				/>
			) : null}

			<ConfirmModal
				isOpen={Boolean(deletingSpecies)}
				onClose={() => setDeletingSpecies(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити вид тварини?"
				description={`Ви впевнені, що хочете видалити вид «${deletingSpecies?.name || ''}»?`}
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default SpeciesTab