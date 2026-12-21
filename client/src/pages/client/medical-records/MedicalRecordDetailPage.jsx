// External libraries
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	ArrowLeft,
	CalendarDays,
	ClipboardList,
	Download,
	FileHeart,
	FileText,
	Paperclip,
	PawPrint,
	Pill,
	Printer,
	Stethoscope,
	User,
} from 'lucide-react'

// API & hooks
import { extractAttachmentFilename } from '@api/medical-records.api.js'
import {
	useDownloadMedicalAttachment,
	useMedicalRecord,
} from '@hooks/useMedicalRecords.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { formatDate, formatVetName } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function MedicalRecordDetailPage() {
	const { id } = useParams()
	const [downloadingFile, setDownloadingFile] = useState('')

	const {
		data: recordResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useMedicalRecord(id)

	const downloadMutation = useDownloadMedicalAttachment()

	const record = recordResponse?.data?.medicalRecord
	const errorStatus = error?.response?.status
	const isNotFound =
		errorStatus === 404 || errorStatus === 400 || (!isPending && !isError && !record)

	const handleDownloadAttachment = async (attachmentPath) => {
		const filename = extractAttachmentFilename(attachmentPath)
		if (!filename) {
			toast.error('Некоректне посилання на файл вкладення.')
			return
		}

		setDownloadingFile(attachmentPath)
		let objectUrl = ''

		try {
			const blob = await downloadMutation.mutateAsync(attachmentPath)
			objectUrl = URL.createObjectURL(blob)

			const link = document.createElement('a')
			link.href = objectUrl
			link.download = filename
			link.rel = 'noopener'
			document.body.appendChild(link)
			link.click()
			link.remove()
		} catch (downloadError) {
			toast.error(
				getErrorMessage(downloadError, 'Не вдалося завантажити файл.')
			)
		} finally {
			if (objectUrl) {
				URL.revokeObjectURL(objectUrl)
			}
			setDownloadingFile('')
		}
	}

	if (isPending) {
		return (
			<div
				aria-busy="true"
				aria-label="Завантаження протоколу огляду"
				className="mx-auto max-w-4xl space-y-6 animate-pulse"
			>
				<div className="h-9 w-40 rounded-xl bg-subtle" />
				<Card className="h-44 bg-subtle/60" />
				<Card className="h-72 bg-subtle/60" />
			</div>
		)
	}

	if (isNotFound) {
		return (
			<div className="mx-auto max-w-3xl py-8">
				<EmptyState
					icon={FileHeart}
					title="Медичну картку не знайдено"
					description="Можливо, протокол видалено або ви не маєте доступу до нього."
					action={
						<Button
							type="link"
							to={ROUTES.CLIENT.MEDICAL_CARDS}
							leftIcon={<ArrowLeft className="h-4 w-4" />}
						>
							До списку медкарт
						</Button>
					}
				/>
			</div>
		)
	}

	if (isError) {
		return (
			<QueryErrorState
				error={error}
				fallback="Не вдалося завантажити медичну картку."
				onRetry={refetch}
				className="mx-auto max-w-3xl"
			/>
		)
	}

	const attachments = Array.isArray(record.attachments)
		? record.attachments
		: []
	const visitDate = record.appointment?.date || record.createdAt

	return (
		<div className="mx-auto max-w-4xl space-y-6 print:max-w-none print:space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
				<Button
					type="link"
					to={ROUTES.CLIENT.MEDICAL_CARDS}
					variant="ghost"
					size="sm"
					leftIcon={<ArrowLeft className="h-4 w-4" />}
				>
					Усі медкартки
				</Button>

				<Button
					variant="outline"
					size="sm"
					leftIcon={<Printer className="h-4 w-4" />}
					onClick={() => window.print()}
				>
					Друкувати
				</Button>
			</div>

			{/* Header summary card */}
			<Card
				padding="lg"
				className="space-y-5 print:break-inside-avoid print:shadow-none"
			>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
					<div className="space-y-2">
						<div className="flex flex-wrap items-center gap-2">
							<Badge
								variant="primary"
								size="sm"
							>
								Протокол огляду
							</Badge>
							<span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted tabular-nums">
								<CalendarDays
									aria-hidden="true"
									className="h-3.5 w-3.5 text-ink-faint"
								/>
								{formatDate(visitDate)}
								{record.appointment?.startTime
									? ` · ${record.appointment.startTime}`
									: ''}
							</span>
						</div>
						<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
							{record.diagnosis}
						</h1>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-3">
					<div className="flex items-start gap-2.5">
						<PawPrint
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
						<div className="min-w-0">
							<p className="text-[11px] font-medium text-ink-faint">
								Улюбленець
							</p>
							{record.pet?.id ? (
								<Link
									to={`${ROUTES.CLIENT.PETS}/${encodeURIComponent(record.pet.id)}`}
									className="text-sm font-semibold text-ink transition-colors hover:text-primary"
								>
									{record.pet.name}
								</Link>
							) : (
								<p className="text-sm font-semibold text-ink">
									{record.pet?.name || '—'}
								</p>
							)}
						</div>
					</div>

					<div className="flex items-start gap-2.5">
						<User
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
						<div className="min-w-0">
							<p className="text-[11px] font-medium text-ink-faint">Лікар</p>
							{record.vet?.userId ? (
								<Link
									to={`${ROUTES.VETS}/${encodeURIComponent(record.vet.userId)}`}
									className="text-sm font-semibold text-ink transition-colors hover:text-primary"
								>
									{formatVetName(record.vet)}
								</Link>
							) : (
								<p className="text-sm font-semibold text-ink">
									{formatVetName(record.vet)}
								</p>
							)}
						</div>
					</div>

					<div className="flex items-start gap-2.5">
						<Stethoscope
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
						<div className="min-w-0">
							<p className="text-[11px] font-medium text-ink-faint">Послуга</p>
							<p className="truncate text-sm font-semibold text-ink">
								{record.appointment?.service?.title || 'Ветеринарний огляд'}
							</p>
						</div>
					</div>
				</div>
			</Card>

			{/* Clinical blocks */}
			<div className="space-y-4">
				{record.anamnesis ? (
					<Card
						padding="md"
						className="space-y-2 print:break-inside-avoid print:shadow-none"
					>
						<h2 className="flex items-center gap-2 text-sm font-bold text-ink">
							<ClipboardList
								aria-hidden="true"
								className="h-4 w-4 text-primary"
							/>
							Анамнез / Скарги
						</h2>
						<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
							{record.anamnesis}
						</p>
					</Card>
				) : null}

				{record.treatmentPlan ? (
					<Card
						padding="md"
						className="space-y-2 print:break-inside-avoid print:shadow-none"
					>
						<h2 className="flex items-center gap-2 text-sm font-bold text-ink">
							<FileText
								aria-hidden="true"
								className="h-4 w-4 text-primary"
							/>
							План лікування та рекомендації
						</h2>
						<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
							{record.treatmentPlan}
						</p>
					</Card>
				) : null}

				{record.prescription ? (
					<Card
						padding="md"
						className="space-y-2 print:break-inside-avoid print:shadow-none"
					>
						<h2 className="flex items-center gap-2 text-sm font-bold text-ink">
							<Pill
								aria-hidden="true"
								className="h-4 w-4 text-primary"
							/>
							Призначення
						</h2>
						<p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
							{record.prescription}
						</p>
					</Card>
				) : null}
			</div>

			{/* Attachments */}
			<Card
				padding="md"
				className="space-y-3 print:break-inside-avoid print:shadow-none"
			>
				<h2 className="flex items-center gap-2 text-sm font-bold text-ink">
					<Paperclip
						aria-hidden="true"
						className="h-4 w-4 text-primary"
					/>
					Прикріплені файли ({attachments.length})
				</h2>

				{attachments.length === 0 ? (
					<p className="text-sm text-ink-muted">
						До цього протоколу не додано файлів або результатів аналізів.
					</p>
				) : (
					<ul className="space-y-2">
						{attachments.map((filePath) => {
							const filename = extractAttachmentFilename(filePath) || filePath
							const isDownloading = downloadingFile === filePath

							return (
								<li
									key={filePath}
									className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-subtle/50 px-3.5 py-2.5"
								>
									<span className="min-w-0 truncate text-sm font-medium text-ink">
										{filename}
									</span>
									<Button
										variant="outline"
										size="sm"
										loading={isDownloading}
										disabled={Boolean(downloadingFile) && !isDownloading}
										leftIcon={<Download className="h-4 w-4" />}
										onClick={() => handleDownloadAttachment(filePath)}
										className="print:hidden"
									>
										Завантажити
									</Button>
								</li>
							)
						})}
					</ul>
				)}
			</Card>
		</div>
	)
}

export default MedicalRecordDetailPage