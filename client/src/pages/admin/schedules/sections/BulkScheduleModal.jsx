// External libraries
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

// API & hooks
import { useCreateBulkSchedules } from '@hooks/useSchedules.js'

// State & schemas
import { bulkScheduleSchema } from '@schemas/schedule.schema.js'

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

const WEEKDAYS = [
	{ value: 1, label: 'Пн' },
	{ value: 2, label: 'Вт' },
	{ value: 3, label: 'Ср' },
	{ value: 4, label: 'Чт' },
	{ value: 5, label: 'Пт' },
	{ value: 6, label: 'Сб' },
	{ value: 0, label: 'Нд' },
]

function BulkScheduleModal({ isOpen, onClose, vetId, defaultFrom, defaultTo }) {
	const [serverError, setServerError] = useState('')
	const [resultReport, setResultReport] = useState(null)

	const bulkMutation = useCreateBulkSchedules()

	const {
		register,
		handleSubmit,
		control,
		setValue,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(bulkScheduleSchema),
		defaultValues: {
			vetId,
			from: defaultFrom,
			to: defaultTo,
			startTime: '09:00',
			endTime: '17:00',
			breakStart: '13:00',
			breakEnd: '14:00',
			daysOfWeek: [1, 2, 3, 4, 5],
			skipExisting: true,
		},
	})

	const watchedDays = useWatch({ control, name: 'daysOfWeek' })
	const daysOfWeek = Array.isArray(watchedDays) ? watchedDays : []
	const skipExisting = Boolean(useWatch({ control, name: 'skipExisting' }))

	const toggleDay = (dayVal) => {
		const nextDays = daysOfWeek.includes(dayVal)
			? daysOfWeek.filter((item) => item !== dayVal)
			: [...daysOfWeek, dayVal]

		setValue('daysOfWeek', nextDays, { shouldValidate: true })
	}

	const onSubmit = async (values) => {
		setServerError('')
		setResultReport(null)

		try {
			const response = await bulkMutation.mutateAsync({
				vetId,
				from: values.from,
				to: values.to,
				daysOfWeek: values.daysOfWeek,
				startTime: values.startTime,
				endTime: values.endTime,
				breakStart: values.breakStart || null,
				breakEnd: values.breakEnd || null,
				skipExisting: Boolean(values.skipExisting),
			})
			const data = response?.data || {}
			setResultReport({
				createdCount: data.createdCount ?? 0,
				skippedDates: Array.isArray(data.skippedDates) ? data.skippedDates : [],
			})
			toast.success(`Створено змін: ${data.createdCount ?? 0}`)
		} catch (err) {
			applyServerFieldErrors(err, setError)
			setServerError(
				getErrorMessage(err, 'Не вдалося виконати пакетне планування.')
			)
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			onClose={() => !bulkMutation.isPending && onClose?.()}
			title="Пакетне планування змін"
			description="Створіть графік одразу на діапазон дат для обраних днів тижня."
			size="md"
			footer={
				<>
					<Button
						variant="outline"
						onClick={onClose}
						disabled={bulkMutation.isPending}
					>
						{resultReport ? 'Закрити' : 'Скасувати'}
					</Button>
					<Button
						type="submit"
						form="admin-bulk-schedule-form"
						loading={bulkMutation.isPending}
					>
						Запланувати
					</Button>
				</>
			}
		>
			<form
				id="admin-bulk-schedule-form"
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

				{resultReport ? (
					<div className="space-y-1.5 rounded-xl border border-primary/30 bg-primary-soft/50 px-4 py-3 text-sm text-ink">
						<p className="flex items-center gap-2 font-bold text-primary">
							<CheckCircle2 className="h-4 w-4" />
							Створено змін: {resultReport.createdCount}
						</p>
						{resultReport.skippedDates.length > 0 ? (
							<p className="text-xs text-ink-muted">
								Пропущено (вже існували):{' '}
								<span className="font-medium tabular-nums">
									{resultReport.skippedDates.join(', ')}
								</span>
							</p>
						) : null}
					</div>
				) : null}

				<div className="grid grid-cols-2 gap-3">
					<Input
						label="З дати"
						type="date"
						required
						error={errors.from?.message}
						{...register('from')}
					/>
					<Input
						label="По дату"
						type="date"
						required
						error={errors.to?.message}
						{...register('to')}
					/>
				</div>

				<div className="space-y-2">
					<span className="text-sm font-medium text-ink">Дні тижня</span>
					<div className="flex flex-wrap gap-2">
						{WEEKDAYS.map((day) => {
							const active = daysOfWeek.includes(day.value)
							return (
								<button
									key={day.value}
									type="button"
									onClick={() => toggleDay(day.value)}
									aria-pressed={active}
									className={cn(
										'h-9 min-w-11 cursor-pointer rounded-xl border px-3 text-xs font-semibold transition',
										active
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-border-subtle bg-surface text-ink-muted hover:text-ink'
									)}
								>
									{day.label}
								</button>
							)
						})}
					</div>
					{errors.daysOfWeek?.message ? (
						<p
							role="alert"
							className="text-xs font-medium text-danger"
						>
							{errors.daysOfWeek.message}
						</p>
					) : null}
				</div>

				<div className="grid grid-cols-2 gap-3">
					<Input
						label="Початок зміни"
						type="time"
						required
						error={errors.startTime?.message}
						{...register('startTime')}
					/>
					<Input
						label="Кінець зміни"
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

				<label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
					<input
						type="checkbox"
						checked={skipExisting}
						onChange={(e) =>
							setValue('skipExisting', e.target.checked, {
								shouldValidate: true,
							})
						}
						className="h-4 w-4 accent-primary"
					/>
					<span>Пропускати дні, де вже є зміна</span>
				</label>
			</form>
		</Modal>
	)
}

export default BulkScheduleModal
