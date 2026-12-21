// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import {
	useCreateTag,
	useDeleteTag,
	useTags,
	useUpdateTag,
} from '@hooks/useTags.js'

// State & schemas
import { createTagSchema, updateTagSchema } from '@schemas/tag.schema.js'

// Constants, config & utils
import { getHexBadgeStyle } from '@utils/color-badge.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ColorPickerField from '@ui/ColorPickerField.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'

const TAG_COLOR_PRESETS = [
	'#3B82F6',
	'#10B981',
	'#EF4444',
	'#F59E0B',
	'#8B5CF6',
	'#EC4899',
]

const DEFAULT_PAGE_LIMIT = 24
const PAGE_LIMIT_OPTIONS = [12, 24, 48]

function TagFormModal({ isOpen, onClose, tag }) {
	const isEdit = Boolean(tag?.id)
	const [serverError, setServerError] = useState('')
	const createMutation = useCreateTag()
	const updateMutation = useUpdateTag()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const {
		register,
		handleSubmit,
		control,
		setValue,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updateTagSchema : createTagSchema),
		defaultValues: {
			name: tag?.name || '',
			color: tag?.color || '#3B82F6',
		},
	})

	const selectedColor = useWatch({ control, name: 'color' })
	const watchedName = useWatch({ control, name: 'name' })

	const onSubmit = async (values) => {
		setServerError('')
		try {
			const response = isEdit
				? await updateMutation.mutateAsync({ id: tag.id, payload: values })
				: await createMutation.mutateAsync(values)
			toast.success(
				response?.message || (isEdit ? 'Тег оновлено' : 'Тег створено')
			)
			onClose?.()
		} catch (err) {
			applyServerFieldErrors(err, setError)
			setServerError(getErrorMessage(err, 'Не вдалося зберегти тег.'))
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !isSaving && onClose?.()}
			title={isEdit ? 'Редагувати тег' : 'Новий тег'}
			size="md"
			footer={
				<>
					<Button variant="outline" onClick={onClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-tag-form" loading={isSaving}>
						{isEdit ? 'Зберегти' : 'Створити'}
					</Button>
				</>
			}
		>
			<form
				id="admin-tag-form"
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
					label="Назва тегу"
					required
					error={errors.name?.message}
					{...register('name')}
				/>

				<ColorPickerField
					label="Колір тегу"
					value={selectedColor}
					onChange={(hex) => setValue('color', hex, { shouldValidate: true })}
					presets={TAG_COLOR_PRESETS}
					previewText={watchedName?.trim() || 'Тег спеціалізації'}
					placeholder="#3B82F6"
					error={errors.color?.message}
				/>
			</form>
		</Modal>
	)
}

function TagsTab() {
	const [searchInput, setSearchInput] = useState('')
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(DEFAULT_PAGE_LIMIT)
	const [editingTag, setEditingTag] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingTag, setDeletingTag] = useState(null)

	const debouncedSearch = useDebounce(searchInput, 250)

	const {
		data: tagsResponse,
		isPending,
		isFetching,
		isError,
		error,
		refetch,
	} = useTags({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const deleteMutation = useDeleteTag()
	const tags = tagsResponse?.data?.tags ?? []
	const pagination = tagsResponse?.data?.pagination ?? {
		page: 1,
		limit,
		total: 0,
		totalPages: 1,
	}

	const handleConfirmDelete = async () => {
		if (!deletingTag?.id) return
		try {
			const response = await deleteMutation.mutateAsync(deletingTag.id)
			toast.success(response?.message || 'Тег видалено')
			setDeletingTag(null)
		} catch (err) {
			toast.error(getErrorMessage(err, 'Не вдалося видалити тег.'))
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="relative max-w-sm flex-1">
					<Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
					<Input
						placeholder="Пошук тегу..."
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
							setEditingTag(null)
							setIsModalOpen(true)
						}}
					>
						Додати тег
					</Button>
				</div>
			</div>

			{isPending ? (
				<Card className="h-40 animate-pulse bg-subtle/60" />
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити список тегів."
					onRetry={refetch}
				/>
			) : tags.length === 0 ? (
				<EmptyState
					title="Тегів не знайдено"
					description="Додайте новий тег спеціалізації або змініть пошуковий запит."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{tags.map((tag) => (
						<Card
							key={tag.id}
							padding="sm"
							className="flex items-center justify-between gap-2 px-4 py-3"
						>
							<div className="min-w-0 space-y-1">
								<span
									style={getHexBadgeStyle(tag.color)}
									className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
								>
									{tag.name}
								</span>
								{tag.color ? (
									<p className="font-mono text-[11px] text-ink-faint uppercase tabular-nums">
										{tag.color}
									</p>
								) : null}
							</div>

							<div className="flex shrink-0 items-center gap-0.5">
								<Button
									size="sm"
									variant="ghost"
									aria-label={`Редагувати ${tag.name}`}
									onClick={() => {
										setEditingTag(tag)
										setIsModalOpen(true)
									}}
								>
									<Pencil className="h-4 w-4" />
								</Button>
								<Button
									size="sm"
									variant="ghost"
									aria-label={`Видалити ${tag.name}`}
									onClick={() => setDeletingTag(tag)}
									className="text-danger hover:bg-danger-soft hover:text-danger"
								>
									<Trash2 className="h-4 w-4" />
								</Button>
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
				<TagFormModal
					isOpen={isModalOpen}
					onClose={() => {
						setIsModalOpen(false)
						setEditingTag(null)
					}}
					tag={editingTag}
				/>
			) : null}

			<ConfirmModal
				isOpen={Boolean(deletingTag)}
				onClose={() => setDeletingTag(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити тег?"
				description={`Ви впевнені, що хочете видалити тег «${deletingTag?.name || ''}»?`}
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default TagsTab