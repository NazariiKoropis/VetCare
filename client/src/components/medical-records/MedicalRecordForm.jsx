// External libraries
import { useId, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
	AlertCircle,
	CheckCircle2,
	FileUp,
	Paperclip,
	Save,
	X,
} from 'lucide-react'

// API & hooks
import {
	useCreateMedicalRecord,
	useUpdateMedicalRecord,
} from '@hooks/useMedicalRecords.js'

// State & schemas
import { validateFileList } from '@schemas/common.schema.js'
import {
	createMedicalRecordSchema,
	updateMedicalRecordSchema,
} from '@schemas/medical-record.schema.js'

// Constants, config & utils
import {
	MAX_RECORD_ATTACHMENTS,
	MAX_RECORD_FILE_SIZE_MB,
	RECORD_MIME_TYPES,
} from '@constants/files.js'
import {
	applyServerFieldErrors,
	getErrorMessage,
} from '@utils/get-error-message.js'

// Components
import MedicalAttachmentsList from '@components/medical-records/MedicalAttachmentsList.jsx'
import Button from '@ui/Button.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import Textarea from '@ui/Textarea.jsx'

const formatFileSize = (bytes) => {
	if (!Number.isFinite(bytes) || bytes <= 0) return ''
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`
	return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
}

function MedicalRecordForm({ appointmentId, existingRecord = null, onSaved }) {
	const fileInputId = useId()
	const isEdit = Boolean(existingRecord?.id)

	const [serverError, setServerError] = useState('')
	const [newFiles, setNewFiles] = useState([])
	const [fileError, setFileError] = useState('')
	const [pendingRemovePath, setPendingRemovePath] = useState('')

	const createMutation = useCreateMedicalRecord()
	const updateMutation = useUpdateMedicalRecord()
	const isSaving = createMutation.isPending || updateMutation.isPending

	const existingAttachments = Array.isArray(existingRecord?.attachments)
		? existingRecord.attachments
		: []

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(
			isEdit ? updateMedicalRecordSchema : createMedicalRecordSchema
		),
		defaultValues: {
			...(isEdit ? {} : { appointmentId }),
			diagnosis: existingRecord?.diagnosis || '',
			anamnesis: existingRecord?.anamnesis || '',
			treatmentPlan: existingRecord?.treatmentPlan || '',
			prescription: existingRecord?.prescription || '',
		},
	})

	const handleFilesSelected = (event) => {
		const picked = Array.from(event.target.files || [])
		event.target.value = ''
		if (picked.length === 0) return

		const combined = [...newFiles, ...picked]
		if (existingAttachments.length + combined.length > MAX_RECORD_ATTACHMENTS) {
			setFileError(
				`Можна прикріпити не більше ${MAX_RECORD_ATTACHMENTS} файлів до одного протоколу.`
			)
			return
		}

		const validation = validateFileList(combined, {
			allowedMimeTypes: RECORD_MIME_TYPES,
			maxSizeMb: MAX_RECORD_FILE_SIZE_MB,
			maxFiles: MAX_RECORD_ATTACHMENTS,
		})

		if (!validation.isValid) {
			setFileError(validation.error || 'Некоректний файл вкладення.')
			return
		}

		setFileError('')
		setNewFiles(combined)
	}

	const handleRemoveNewFile = (index) => {
		setNewFiles((prev) => prev.filter((_, idx) => idx !== index))
		setFileError('')
	}

	const handleConfirmRemoveExisting = async () => {
		if (!pendingRemovePath || !existingRecord?.id) return
		setServerError('')

		try {
			const response = await updateMutation.mutateAsync({
				id: existingRecord.id,
				payload: { removeAttachments: [pendingRemovePath] },
			})
			toast.success('Вкладення видалено')
			setPendingRemovePath('')
			onSaved?.(response?.data?.medicalRecord)
		} catch (removeError) {
			toast.error(
				getErrorMessage(removeError, 'Не вдалося видалити вкладення.')
			)
		}
	}

	const onSubmit = async (values) => {
		setServerError('')

		try {
			const response = isEdit
				? await updateMutation.mutateAsync({
						id: existingRecord.id,
						payload: {
							diagnosis: values.diagnosis,
							anamnesis: values.anamnesis || null,
							treatmentPlan: values.treatmentPlan || null,
							prescription: values.prescription || null,
						},
						attachments: newFiles,
					})
				: await createMutation.mutateAsync({
						payload: {
							appointmentId,
							diagnosis: values.diagnosis,
							anamnesis: values.anamnesis || null,
							treatmentPlan: values.treatmentPlan || null,
							prescription: values.prescription || null,
						},
						attachments: newFiles,
					})

			setNewFiles([])
			toast.success(
				response?.message ||
					(isEdit
						? 'Протокол огляду оновлено'
						: 'Протокол збережено, прийом завершено!')
			)
			onSaved?.(response?.data?.medicalRecord)
		} catch (submitError) {
			applyServerFieldErrors(submitError, setError)
			const message = getErrorMessage(
				submitError,
				'Не вдалося зберегти протокол огляду.'
			)
			setServerError(message)
			toast.error(message)
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="space-y-5"
		>
			{serverError ? (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
				>
					<AlertCircle
						aria-hidden="true"
						className="mt-0.5 h-4 w-4 shrink-0"
					/>
					<span>{serverError}</span>
				</div>
			) : null}

			<Textarea
				label="Діагноз"
				required
				rows={2}
				placeholder="Вкажіть основний діагноз (обовʼязково для завершення прийому)..."
				error={errors.diagnosis?.message}
				{...register('diagnosis')}
			/>

			<Textarea
				label="Анамнез / Скарги"
				rows={3}
				placeholder="Опишіть скарги власника, симптоми та перебіг..."
				error={errors.anamnesis?.message}
				{...register('anamnesis')}
			/>

			<Textarea
				label="План лікування та рекомендації"
				rows={3}
				placeholder="Рекомендації з догляду, харчування, повторного візиту..."
				error={errors.treatmentPlan?.message}
				{...register('treatmentPlan')}
			/>

			<Textarea
				label="Призначення та рецепти"
				rows={3}
				placeholder="Препарати, дозування та тривалість курсу..."
				error={errors.prescription?.message}
				{...register('prescription')}
			/>

			{/* Existing attachments (edit mode) */}
			{isEdit ? (
				<div className="space-y-2.5">
					<h3 className="text-sm font-bold text-ink">
						Збережені файли ({existingAttachments.length})
					</h3>
					<MedicalAttachmentsList
						attachments={existingAttachments}
						disabled={isSaving}
						onRequestRemove={(filePath) => setPendingRemovePath(filePath)}
					/>
				</div>
			) : null}

			{/* New attachments picker */}
			<div className="space-y-3 rounded-2xl border border-border-subtle bg-subtle/40 p-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<p className="text-sm font-bold text-ink">
							{isEdit ? 'Додати нові файли' : 'Прикріпити файли'}
						</p>
						<p className="text-xs text-ink-muted">
							JPG, PNG, WebP або PDF · до {MAX_RECORD_FILE_SIZE_MB} МБ · максимум{' '}
							{MAX_RECORD_ATTACHMENTS} файлів
						</p>
					</div>

					<label
						htmlFor={fileInputId}
						className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-ink transition hover:border-border-strong hover:bg-subtle"
					>
						<FileUp
							aria-hidden="true"
							className="h-4 w-4 text-primary"
						/>
						<span>Обрати файли</span>
					</label>
					<input
						id={fileInputId}
						type="file"
						multiple
						accept={RECORD_MIME_TYPES.join(',')}
						onChange={handleFilesSelected}
						disabled={isSaving}
						className="sr-only"
					/>
				</div>

				{fileError ? (
					<p
						role="alert"
						className="text-xs font-medium text-danger"
					>
						{fileError}
					</p>
				) : null}

				{newFiles.length > 0 ? (
					<ul className="space-y-2">
						{newFiles.map((file, idx) => (
							<li
								key={`${file.name}-${file.size}-${idx}`}
								className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs"
							>
								<span className="inline-flex min-w-0 items-center gap-2 text-ink">
									<Paperclip
										aria-hidden="true"
										className="h-3.5 w-3.5 shrink-0 text-primary"
									/>
									<span className="truncate font-medium">{file.name}</span>
									<span className="shrink-0 text-ink-faint tabular-nums">
										{formatFileSize(file.size)}
									</span>
								</span>
								<button
									type="button"
									disabled={isSaving}
									onClick={() => handleRemoveNewFile(idx)}
									aria-label={`Прибрати файл ${file.name}`}
									className="cursor-pointer rounded p-1 text-ink-faint transition hover:bg-danger-soft hover:text-danger"
								>
									<X className="h-3.5 w-3.5" />
								</button>
							</li>
						))}
					</ul>
				) : null}
			</div>

			<div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
				<Button
					type="submit"
					loading={isSaving}
					leftIcon={
						isEdit ? (
							<Save className="h-4 w-4" />
						) : (
							<CheckCircle2 className="h-4 w-4" />
						)
					}
				>
					{isEdit
						? 'Зберегти зміни'
						: 'Зберегти та завершити прийом'}
				</Button>
			</div>

			<ConfirmModal
				isOpen={Boolean(pendingRemovePath)}
				onClose={() => setPendingRemovePath('')}
				onConfirm={handleConfirmRemoveExisting}
				title="Видалити вкладення?"
				description="Файл буде остаточно видалено з цього медичного протоколу."
				confirmText="Видалити"
				danger
				loading={updateMutation.isPending}
			/>
		</form>
	)
}

export default MedicalRecordForm