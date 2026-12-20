// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, Star } from 'lucide-react'

// API & hooks
import { useCreateReview, useUpdateReview } from '@hooks/useReviews.js'

// State & schemas
import {
	createReviewSchema,
	updateReviewSchema,
} from '@schemas/review.schema.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'
import Textarea from '@ui/Textarea.jsx'

const RATING_STARS = [1, 2, 3, 4, 5]

function ReviewFormBody({
	vetId,
	review,
	isEdit,
	defaultServiceIds,
	onClose,
	onSaved,
	createReviewMutation,
	updateReviewMutation,
}) {
	const existingServiceIds = Array.isArray(review?.services)
		? review.services.map((s) => s.id).filter(Boolean)
		: []

	const [serverError, setServerError] = useState('')
	const [selectedRating, setSelectedRating] = useState(
		Number(review?.rating) || 5
	)

	const {
		register,
		handleSubmit,
		setValue,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updateReviewSchema : createReviewSchema),
		defaultValues: {
			vetId: vetId || review?.vetId || '',
			rating: Number(review?.rating) || 5,
			title: review?.title || '',
			comment: review?.comment || '',
			serviceIds: isEdit ? existingServiceIds : defaultServiceIds,
		},
	})

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = isEdit
				? await updateReviewMutation.mutateAsync({
						id: review.id,
						payload: {
							rating: values.rating,
							title: values.title || null,
							comment: values.comment || null,
						},
					})
				: await createReviewMutation.mutateAsync({
						vetId: values.vetId || vetId,
						rating: values.rating,
						title: values.title || null,
						comment: values.comment || null,
						serviceIds: values.serviceIds || [],
					})

			toast.success(
				response?.message ||
					(isEdit ? 'Відгук оновлено' : 'Дякуємо за ваш відгук!')
			)
			onSaved?.(response?.data?.review)
			onClose?.()
		} catch (error) {
			applyServerFieldErrors(error, setError)
			setServerError(
				getErrorMessage(error, 'Не вдалося зберегти відгук. Спробуйте ще раз.')
			)
		}
	}

	return (
		<form
			id="review-form-modal"
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="space-y-4"
		>
			{serverError ? (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger"
				>
					<AlertCircle
						aria-hidden="true"
						className="mt-0.5 h-4 w-4 shrink-0"
					/>
					<span>{serverError}</span>
				</div>
			) : null}

			<div className="space-y-2">
				<span className="text-sm font-medium text-ink">
					Ваша оцінка <span className="text-accent">*</span>
				</span>
				<div
					role="radiogroup"
					aria-label="Оцінка від 1 до 5"
					className="flex items-center gap-1.5"
				>
					{RATING_STARS.map((starValue) => {
						const isActive = starValue <= selectedRating

						return (
							<button
								key={starValue}
								type="button"
								role="radio"
								aria-checked={selectedRating === starValue}
								aria-label={`${starValue} з 5`}
								onClick={() => {
									setSelectedRating(starValue)
									setValue('rating', starValue, { shouldValidate: true })
								}}
								className="cursor-pointer rounded-lg p-1.5 transition hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
							>
								<Star
									aria-hidden="true"
									className={cn(
										'h-7 w-7 transition-colors',
										isActive
											? 'fill-accent text-accent'
											: 'text-border-strong hover:text-accent/70'
									)}
								/>
							</button>
						)
					})}
					<span className="ml-2 text-sm font-semibold text-ink tabular-nums">
						{selectedRating} / 5
					</span>
				</div>
				{errors.rating?.message ? (
					<p
						role="alert"
						className="text-xs font-medium text-danger"
					>
						{errors.rating.message}
					</p>
				) : null}
			</div>

			<Input
				label="Заголовок"
				placeholder="Коротко про враження (опціонально)"
				error={errors.title?.message}
				{...register('title')}
			/>

			<Textarea
				label="Коментар"
				rows={4}
				placeholder="Поділіться деталями прийому, підходом лікаря та результатом..."
				error={errors.comment?.message}
				{...register('comment')}
			/>
		</form>
	)
}

function ReviewFormModal({
	isOpen,
	onClose,
	vetId,
	vetName = 'ветеринара',
	review = null,
	defaultServiceIds = [],
	onSaved,
}) {
	const isEdit = Boolean(review?.id)
	const createReviewMutation = useCreateReview()
	const updateReviewMutation = useUpdateReview()
	const isSaving =
		createReviewMutation.isPending || updateReviewMutation.isPending

	const handleSafeClose = () => {
		if (!isSaving) {
			onClose?.()
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleSafeClose}
			title={isEdit ? 'Редагувати відгук' : 'Залишити відгук'}
			description={`Оцініть прийом у спеціаліста: ${vetName}.`}
			size="md"
			closeOnBackdrop={!isSaving}
			closeOnEscape={!isSaving}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={isSaving}
					>
						Скасувати
					</Button>
					<Button
						type="submit"
						form="review-form-modal"
						loading={isSaving}
					>
						{isEdit ? 'Зберегти зміни' : 'Опублікувати відгук'}
					</Button>
				</>
			}
		>
			{isOpen ? (
				<ReviewFormBody
					key={review?.id || vetId || 'create-review'}
					vetId={vetId}
					review={review}
					isEdit={isEdit}
					defaultServiceIds={defaultServiceIds}
					onClose={onClose}
					onSaved={onSaved}
					createReviewMutation={createReviewMutation}
					updateReviewMutation={updateReviewMutation}
				/>
			) : null}
		</Modal>
	)
}

export default ReviewFormModal
