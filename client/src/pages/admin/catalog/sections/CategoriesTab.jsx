// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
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
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ColorPickerField from '@ui/ColorPickerField.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'

const COLOR_PRESETS = [
	'#1E3F35',
	'#2F6F5E',
	'#C87D55',
	'#3B6E8C',
	'#B85C38',
	'#6B7280',
]

const DEFAULT_PAGE_LIMIT = 9
const PAGE_LIMIT_OPTIONS = [6, 9, 18]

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
	const watchedName = useWatch({ control, name: 'name' })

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
			size="md"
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

				<ColorPickerField
					label="Колір категорії"
					value={selectedColor}
					onChange={(hex) => setValue('color', hex, { shouldValidate: true })}
					presets={COLOR_PRESETS}
					previewText={watchedName?.trim() || 'Категорія'}
					error={errors.color?.message}
				/>
			</form>
		</Modal>
	)
}

function CategoriesTab() {
	const [searchInput, setSearchInput] = useState('')
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(DEFAULT_PAGE_LIMIT)
	const [editingCategory, setEditingCategory] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingCategory, setDeletingCategory] = useState(null)

	const debouncedSearch = useDebounce(searchInput, 250)

	const {
		data: categoriesResponse,
		isPending,
		isFetching,
		isError,
		error,
		refetch,
	} = useServiceCategories({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const deleteMutation = useDeleteServiceCategory()
	const categories = categoriesResponse?.data?.serviceCategories ?? []
	const pagination = categoriesResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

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
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="relative max-w-sm flex-1">
					<Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
					<Input
						placeholder="Пошук категорії..."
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

				<div className="flex flex-wrap items-center gap-2.5">
					<span className="inline-flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
						Усього: <strong className="text-ink">{pagination.total}</strong>
						{isFetching && !isPending ? (
							<Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
						) : null}
					</span>
					<PageSizeSelect
						value={limit}
						options={PAGE_LIMIT_OPTIONS}
						onChange={(nextLimit) => {
							setLimit(nextLimit)
							setPage(1)
						}}
					/>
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
			</div>

			{isPending ? (
				<Card className="h-40 animate-pulse bg-subtle/60" />
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити категорії послуг."
					onRetry={refetch}
				/>
			) : categories.length === 0 ? (
				<EmptyState
					title="Категорій не знайдено"
					description="Створіть першу категорію або змініть пошуковий запит."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{categories.map((cat) => (
						<Card
							key={cat.id}
							padding="md"
							className="flex flex-col justify-between gap-3"
						>
							<div className="flex items-start justify-between gap-2">
								<span
									style={getHexBadgeStyle(cat.color)}
									className="inline-flex min-w-0 max-w-full items-center truncate rounded-full border px-2.5 py-0.5 text-xs font-semibold"
								>
									{cat.name}
								</span>

								<div className="flex shrink-0 items-center gap-0.5">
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
							</div>

							<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
								<span className="inline-flex items-center gap-1.5 font-mono uppercase">
									<span
										aria-hidden="true"
										className="h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/25"
										style={{ backgroundColor: cat.color || '#1E3F35' }}
									/>
									{cat.color || '#1E3F35'}
								</span>
								<Badge variant="neutral" size="sm">
									Послуг: {cat._count?.services ?? 0}
								</Badge>
							</div>
						</Card>
					))}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={setPage}
				disabled={isFetching}
			/>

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