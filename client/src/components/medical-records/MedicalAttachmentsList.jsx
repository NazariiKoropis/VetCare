// External libraries
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Download, Paperclip, Trash2 } from 'lucide-react'

// API & hooks
import { extractAttachmentFilename } from '@api/medical-records.api.js'
import { useDownloadMedicalAttachment } from '@hooks/useMedicalRecords.js'

// Constants, config & utils
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Button from '@ui/Button.jsx'

function MedicalAttachmentsList({
	attachments = [],
	emptyText = 'До цього протоколу не додано файлів.',
	onRequestRemove,
	disabled = false,
}) {
	const [downloadingFile, setDownloadingFile] = useState('')
	const downloadMutation = useDownloadMedicalAttachment()

	const handleDownload = async (attachmentPath) => {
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

	if (!Array.isArray(attachments) || attachments.length === 0) {
		return <p className="text-sm text-ink-muted">{emptyText}</p>
	}

	return (
		<ul className="space-y-2">
			{attachments.map((filePath) => {
				const filename = extractAttachmentFilename(filePath) || filePath
				const isDownloading = downloadingFile === filePath

				return (
					<li
						key={filePath}
						className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-subtle/50 px-3.5 py-2.5"
					>
						<span className="inline-flex min-w-0 flex-1 items-center gap-2 text-sm font-medium text-ink">
							<Paperclip
								aria-hidden="true"
								className="h-4 w-4 shrink-0 text-ink-faint"
							/>
							<span className="truncate">{filename}</span>
						</span>

						<div className="flex shrink-0 items-center gap-1.5">
							<Button
								variant="outline"
								size="sm"
								loading={isDownloading}
								disabled={
									disabled || (Boolean(downloadingFile) && !isDownloading)
								}
								leftIcon={<Download className="h-4 w-4" />}
								onClick={() => handleDownload(filePath)}
							>
								Завантажити
							</Button>

							{onRequestRemove ? (
								<Button
									variant="ghost"
									size="sm"
									disabled={disabled || isDownloading}
									aria-label={`Видалити файл ${filename}`}
									onClick={() => onRequestRemove(filePath)}
									className="px-2 text-ink-muted hover:bg-danger-soft hover:text-danger"
								>
									<Trash2
										aria-hidden="true"
										className="h-4 w-4"
									/>
								</Button>
							) : null}
						</div>
					</li>
				)
			})}
		</ul>
	)
}

export default MedicalAttachmentsList