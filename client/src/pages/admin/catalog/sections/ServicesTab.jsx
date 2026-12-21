// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
	AlertCircle,
	Clock,
	Loader2,
	Pencil,
	Plus,
	Search,
	Trash2,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useServiceCategories } from '@hooks/useServiceCategories.js'
import {
	useCreateService,
	useDeleteService,
	useServices,
	useUpdateService,
} from '@hooks/useServices.js'

// State & schemas
import { createServiceSchema, updateServiceSchema } from '@schemas/service.schema.js'

// Constants, config & utils
import { SLOT_STEP_MINUTES } from '@constants/appointments.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { formatDuration, formatPrice } from '@utils/formatters.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'
import Textarea from '@ui/Textarea.jsx'

const DEFAULT_PAGE_LIMIT = 12
const PAGE_LIMIT_OPTIONS = [6, 12, 24]

function ServiceFormModal({ isOpen, onClose, service, categoryOptions }) {
	const isEdit = Boolean(service?.id)
	const [serverError, setServerError] = useState('')
	const createMutation = useCreateService()
	const updateMutation = useUpdateService()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updateServiceSchema : createServiceSchema),
		defaultValues: {
			title: service?.title || '',
			description: service?.description || '',
			price: service?.price !== undefined ? String(service.price) : '',
			durationMinutes: String(service?.durationMinutes || 30),
			categoryId: service?.categoryId || service?.category?.id || '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')
		const payload = {
			title: values.title,
			description: values.description || null,
			price: Number(values.price),
			durationMinutes: Number(values.durationMinutes),
			categoryId: values.categoryId,
		}

		try {
			const response = isEdit
				? await updateMutation.mutateAsync({ id: service.id, payload })
				: await createMutation.mutateAsync(payload)
			toast.success(
				response?.message || (isEdit ? 'Послугу оновлено' : 'Послугу створено')
			)
			onClose?.()
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			setServerError(getErrorMessage(submitError, 'Не вдалося зберегти послугу.'))
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !isSaving && onClose?.()}
			title={isEdit ? 'Редагувати послугу' : 'Нова послуга'}
			size="md"
			footer={
				<>
					<Button variant="outline" onClick={onClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-service-form" loading={isSaving}>
						{isEdit ? 'Зберегти' : 'Створити'}
					</Button>
				</>
			}
		>
			<form
				id="admin-service-form"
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
					label="Назва послуги"
					required
					error={errors.title?.message}
					{...register('title')}
				/>

				<Select
					label="Категорія"
					required
					placeholder="Оберіть категорію"
					placeholderDisabled
					options={categoryOptions}
					error={errors.categoryId?.message}
					{...register('categoryId')}
				/>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input
						label="Ціна (грн)"
						type="number"
						step="0.01"
						min="1"
						required
						error={errors.price?.message}
						{...register('price')}
					/>
					<Input
						label={`Тривалість (кратна ${SLOT_STEP_MINUTES} хв)`}
						type="number"
						step={SLOT_STEP_MINUTES}
						min={SLOT_STEP_MINUTES}
						max={240}
						required
						error={errors.durationMinutes?.message}
						{...register('durationMinutes')}
					/>
				</div>

				<Textarea
					label="Опис"
					rows={3}
					error={errors.description?.message}
					{...register('description')}
				/>
			</form>
		</Modal>
	)
}

function ServicesTab() {
	const [searchInput, setSearchInput] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(DEFAULT_PAGE_LIMIT)
	const [editingService, setEditingService] = useState(null)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [deletingService, setDeletingService] = useState(null)

	const debouncedSearch = useDebounce(searchInput, 250)

	const { data: categoriesResponse } = useServiceCategories({
		page: 1,
		limit: 100,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const {
		data: servicesResponse,
		isPending,
		isFetching,
		isError,
		error,
		refetch,
	} = useServices({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		categoryId: categoryId || undefined,
		sortBy: 'title',
		sortOrder: 'asc',
	})

	const deleteMutation = useDeleteService()

	const categoryOptions = (categoriesResponse?.data?.serviceCategories ?? []).map(
		(cat) => ({ value: cat.id, label: cat.name })
	)
	const services = servicesResponse?.data?.services ?? []
	const pagination = servicesResponse?.data?.pagination ?? {
		page: 1,
		total: 0,
		totalPages: 1,
	}

	const handleConfirmDelete = async () => {
		if (!deletingService?.id) return
		try {
			const response = await deleteMutation.mutateAsync(deletingService.id)
			toast.success(response?.message || 'Послугу видалено')
			setDeletingService(null)
		} catch (err) {
			toast.error(getErrorMessage(err, 'Не вдалося видалити послугу.'))
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
					<div className="relative">
						<Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
						<Input
							placeholder="Пошук послуги..."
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
					<Select
						placeholder="Усі категорії"
						options={categoryOptions}
						value={categoryId}
						onChange={(e) => {
							setCategoryId(e.target.value)
							setPage(1)
						}}
					/>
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
							setEditingService(null)
							setIsModalOpen(true)
						}}
					>
						Додати послугу
					</Button>
				</div>
			</div>

			{isPending ? (
				<Card className="h-48 animate-pulse bg-subtle/60" />
			) : isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити послуги."
					onRetry={refetch}
				/>
			) : services.length === 0 ? (
				<EmptyState
					title="Послуг не знайдено"
					description="Додайте першу послугу або змініть фільтри."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{services.map((srv) => {
						const category = srv.category
						const badgeStyle =
							typeof category === 'object'
								? getHexBadgeStyle(category?.color)
								: undefined

						return (
							<Card
								key={srv.id}
								padding="md"
								className="flex flex-col justify-between gap-3"
							>
								<div className="space-y-1.5">
									<div className="flex items-start justify-between gap-2">
										<h3 className="text-base font-bold text-ink">
											{srv.title}
										</h3>
										{typeof category === 'object' && category?.name ? (
											<span
												style={badgeStyle}
												className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium"
											>
												{category.name}
											</span>
										) : (
											<Badge variant="primary" size="sm">
												{category || '—'}
											</Badge>
										)}
									</div>
									{srv.description ? (
										<p className="text-xs text-ink-muted line-clamp-2">
											{srv.description}
										</p>
									) : null}
								</div>

								<div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
									<div className="flex items-center gap-3 text-sm tabular-nums">
										<span className="font-bold text-ink">
											{formatPrice(srv.price, 'грн')}
										</span>
										<span className="inline-flex items-center gap-1 text-xs text-ink-muted">
											<Clock className="h-3.5 w-3.5 text-ink-faint" />
											{formatDuration(srv.durationMinutes)}
										</span>
									</div>

									<div className="flex items-center gap-1">
										<Button
											size="sm"
											variant="ghost"
											aria-label={`Редагувати ${srv.title}`}
											onClick={() => {
												setEditingService(srv)
												setIsModalOpen(true)
											}}
										>
											<Pencil className="h-4 w-4" />
										</Button>
										<Button
											size="sm"
											variant="ghost"
											aria-label={`Видалити ${srv.title}`}
											onClick={() => setDeletingService(srv)}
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

			{isModalOpen ? (
				<ServiceFormModal
					isOpen={isModalOpen}
					onClose={() => {
						setIsModalOpen(false)
						setEditingService(null)
					}}
					service={editingService}
					categoryOptions={categoryOptions}
				/>
			) : null}

			<ConfirmModal
				isOpen={Boolean(deletingService)}
				onClose={() => setDeletingService(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити послугу?"
				description={`Ви впевнені, що хочете видалити послугу «${deletingService?.title || ''}»?`}
				confirmText="Видалити"
				danger
				loading={deleteMutation.isPending}
			/>
		</div>
	)
}

export default ServicesTab