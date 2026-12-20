// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle } from 'lucide-react'

// API & hooks
import { useCreateSchedule, useUpdateSchedule } from '@hooks/useSchedules.js'

// State & schemas
import {
	createScheduleSchema,
	updateScheduleSchema,
} from '@schemas/schedule.schema.js'

// Constants, config & utils
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'
import Input from '@ui/Input.jsx'
import Modal from '@ui/Modal.jsx'

function ScheduleFormModal({ isOpen, onClose, vetId, initialDate, schedule }) {
	const isEdit = Boolean(schedule?.id)
	const [serverError, setServerError] = useState('')
	const createMutation = useCreateSchedule()
	const updateMutation = useUpdateSchedule()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(isEdit ? updateScheduleSchema : createScheduleSchema),
		defaultValues: {
			...(isEdit ? {} : { vetId, date: initialDate || '' }),
			startTime: schedule?.startTime || '09:00',
			endTime: schedule?.endTime || '17:00',
			breakStart: schedule?.breakStart || '',
			breakEnd: schedule?.breakEnd || '',
		},
	})

	const onSubmit = async (values) => {
		setServerError('')
		const timePayload = {
			startTime: values.startTime,
			endTime: values.endTime,
			breakStart: values.breakStart || null,
			breakEnd: values.breakEnd || null,
		}

		try {
			const response = isEdit
				? await updateMutation.mutateAsync({
						id: schedule.id,
						payload: timePayload,
					})
				: await createMutation.mutateAsync({
						vetId,
						date: values.date,
						...timePayload,
					})
			toast.success(
				response?.message || (isEdit ? 'Зміну оновлено' : 'Зміну створено')
			)
			onClose?.()
		} catch (err) {
			applyServerFieldErrors(err, setError)
			setServerError(getErrorMessage(err, 'Не вдалося зберегти зміну.'))
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !isSaving && onClose?.()}
			title={isEdit ? 'Редагувати зміну' : 'Додати робочу зміну'}
			size="sm"
			footer={
				<>
					<Button variant="outline" onClick={onClose} disabled={isSaving}>
						Скасувати
					</Button>
					<Button type="submit" form="admin-schedule-form" loading={isSaving}>
						{isEdit ? 'Зберегти' : 'Створити'}
					</Button>
				</>
			}
		>
			<form
				id="admin-schedule-form"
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

				{!isEdit ? (
					<Input
						label="Дата зміни"
						type="date"
						required
						error={errors.date?.message}
						{...register('date')}
					/>
				) : null}

				<div className="grid grid-cols-2 gap-3">
					<Input
						label="Початок"
						type="time"
						required
						error={errors.startTime?.message}
						{...register('startTime')}
					/>
					<Input
						label="Кінець"
						type="time"
						required
						error={errors.endTime?.message}
						{...register('endTime')}
					/>
				</div>

				<div className="grid grid-cols-2 gap-3">
					<Input
						label="Перерва з"
						type="time"
						error={errors.breakStart?.message}
						{...register('breakStart')}
					/>
					<Input
						label="Перерва до"
						type="time"
						error={errors.breakEnd?.message}
						{...register('breakEnd')}
					/>
				</div>
			</form>
		</Modal>
	)
}

export default ScheduleFormModal