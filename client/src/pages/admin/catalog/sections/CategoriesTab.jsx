// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, Pencil, Plus, Trash2 } from 'lucide-react'

// API & hooks
import {
	useCreateServiceCategory,
	useDeleteServiceCategory,
	useServiceCategories,
	useUpdateServiceCategory,
} from '@hooks/useServiceCategories.js'

// State & schemas
import {
	createServiceCategorySchema,
	updateServiceCategorySchema,
} from '@schemas/service-category.schema.js'

// Constants, config & utils
import { getHexBadgeStyle } from '@utils/color-badge.js'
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

const COLOR_PRESETS = [
	'#1E3F35',
	'#2F6F5E',
	'#C87D55',
	'#3B6E8C',
	'#B85C38',
	'#6B7280',
]

function CategoryFormModal({ isOpen, onClose, category }) {
	const isEdit = Boolean(category?.id)
	const [serverError, setServerError] = useState('')
	const createMutation = useCreateServiceCategory()
	const updateMutation = useUpdateServiceCategory()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const {
		register,
		handleSubmit,
		control,
		setValue,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(
			isEdit ? updateServiceCategorySchema : createServiceCategorySchema
		),
		defaultValues: {
			name: category?.name || '',
			color: category?.color || '#1E3F35',
		},
	})

	const selectedColor = useWatch({ control, name: 'color' })

	const onSubmit = async (values) => {
		setServerError('')
		try {
			const response = isEdit
				? await updateMutation.mutateAsync({ id: category.id, payload: values })
				: await createMutation.mutateAsync(values)
			toast.success(
				response?.message || (isEdit ? 'Категорію оновлено' : 'Категорію створено')
			)
			onClose?.()
		} catch (err) {
			applyServerFieldErrors(err, setError)
			setServerError(getErrorMessage(err, 'Не вдалося зберегти категорію.'))
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !isSaving && onClose?.()}
			title={isEdit ? 'Редагувати категорію' : 'Нова категорія послуг'}
			size="sm"
			footer={
				<>
					<Button variant="outline" onClick={onClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-category-form" loading={isSaving}>
						{isEdit ? 'Зберегти' : 'Створити'}
					</Button>
				</>
			}
		>
			<form
				id="admin-category-form"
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
					label="Назва категорії"
					required
					error={errors.name?.message}
					{...register('name')}
				/>

				<div className="space-y-2">
					<Input
						label="HEX-колір"
						placeholder="#1E3F35"
						error={errors.color?.message}
						{...register('color')}
					/>
					<div className="flex flex-wrap items-center gap-2">
						{COLOR_PRESETS.map((hex) => (
							<button
								key={hex}
								type="button"
								aria-label={`Обрати колір ${hex}`}
								onClick={() => setValue('color', hex, { shouldValidate: true })}
								className="h-7 w-7 cursor-pointer rounded-full border-2 transition"
								style={{
									backgroundColor: hex,
									borderColor:
										selectedColor?.toUpperCase() === hex
											? 'var(--text-primary)'
											: 'transparent',
								}}
							/>
						))}
					</div>
				</div>
			</form>
		</Modal>
	)
}

function CategoriesTab() {
	const [editingCategory, setEditingCategory] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingCategory, setDeletingCategory] = useState(null)

	const { data: categoriesResponse, isPending } = useServiceCategories({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const deleteMutation = useDeleteServiceCategory()
	const categories = categoriesResponse?.data?.serviceCategories ?? []

	const handleConfirmDelete = async () => {
		if (!deletingCategory?.id) return
		try {
			const response = await deleteMutation.mutateAsync(deletingCategory.id)
			toast.success(response?.message || 'Категорію видалено')
			setDeletingCategory(null)
		} catch (err) {
			if (err?.response?.status === 409) {
				toast.error(
					'Неможливо видалити категорію, до якої привʼязані послуги.'
				)
			} else {
				toast.error(getErrorMessage(err, 'Не вдалося видалити категорію.'))
			}
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm text-ink-muted tabular-nums">
					Усього категорій: <strong className="text-ink">{categories.length}</strong>
				</p>
				<Button
					size="sm"
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={() => {
						setEditingCategory(null)
						setIsModalOpen(true)
					}}
				>
					Додати категорію
				</Button>
			</div>

			{isPending ? (
				<Card className="h-40 animate-pulse bg-subtle/60" />
			) : categories.length === 0 ? (
				<EmptyState
					title="Категорій ще немає"
					description="Створіть першу категорію для групування послуг."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{categories.map((cat) => (
						<Card
							key={cat.id}
							padding="md"
							className="flex items-center justify-between gap-3"
						>
							<div className="min-w-0 space-y-1.5">
								<span
									style={getHexBadgeStyle(cat.color)}
									className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
								>
									{cat.name}
								</span>
								<div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
									<span>{cat.color || '#1E3F35'}</span>
									<Badge variant="neutral" size="sm">
										Послуг: {cat._count?.services ?? 0}
									</Badge>
								</div>
							</div>

							<div className="flex shrink-0 items-center gap-1">
								<Button
									size="sm"
									variant="ghost"
									aria-label={`Редагувати ${cat.name}`}
									onClick={() => {
										setEditingCategory(cat)
										setIsModalOpen(true)
									}}
								>
									<Pencil className="h-4 w-4" />
								</Button>
								<Button
									size="sm"
									variant="ghost"
									aria-label={`Видалити ${cat.name}`}
									onClick={() => setDeletingCategory(cat)}
									className="text-danger hover:bg-danger-soft hover:text-danger"
								>
									<Trash2 className="h-4 w-4" />
								</Button>
							</div>
						</Card>
					))}
				</div>
			)}

			{isModalOpen ? (
				<CategoryFormModal
					isOpen={isModalOpen}
					onClose={() => {
						setIsModalOpen(false)
						setEditingCategory(null)
					}}
					category={editingCategory}
				/>
			) : null}

			<ConfirmModal
				isOpen={Boolean(deletingCategory)}
				onClose={() => setDeletingCategory(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити категорію?"
				description={`Ви впевнені, що хочете видалити категорію «${deletingCategory?.name || ''}»?`}
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default CategoriesTab