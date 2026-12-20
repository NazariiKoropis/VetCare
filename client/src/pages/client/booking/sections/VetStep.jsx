// External libraries
import { useState } from 'react'
import { Check, RefreshCw, Star, Stethoscope } from 'lucide-react'

// API & hooks
import { useVets } from '@hooks/useVets.js'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getErrorMessage } from '@utils/get-error-message.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const SKELETONS = ['vet-1', 'vet-2', 'vet-3', 'vet-4']

const getVetId = (vet) => vet?.userId || vet?.id || ''

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

const getVetInitials = (vet) => {
	const first = vet?.user?.firstName?.[0] || ''
	const last = vet?.user?.lastName?.[0] || ''
	return `${first}${last}`.toUpperCase() || 'ВЛ'
}

function VetAvatar({ vet }) {
	const [failedUrl, setFailedUrl] = useState(null)
	const resolvedUrl = getMediaUrl(vet?.photoUrl)
	const showPhoto = Boolean(resolvedUrl) && failedUrl !== resolvedUrl

	return (
		<div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-subtle">
			{showPhoto ? (
				<img
					src={resolvedUrl}
					alt={getVetName(vet)}
					onError={() => setFailedUrl(resolvedUrl)}
					className="h-full w-full object-cover"
				/>
			) : (
				<span className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
					{getVetInitials(vet)}
				</span>
			)}
		</div>
	)
}

function VetStep({ serviceId, serviceTitle, selectedVetId, onSelect }) {
	const {
		data: vetsResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useVets(
		{
			page: 1,
			limit: 50,
			serviceId: serviceId || undefined,
		},
		{ enabled: Boolean(serviceId) }
	)

	const vets = vetsResponse?.data?.vets ?? []

	return (
		<div className="space-y-5">
			<div className="space-y-1">
				<h2 className="text-xl font-bold tracking-tight text-ink">
					2. Оберіть ветеринара
				</h2>
				<p className="text-sm text-ink-muted">
					{serviceTitle
						? `Показано спеціалістів, які надають послугу «${serviceTitle}».`
						: 'Оберіть лікаря для запису на прийом.'}
				</p>
			</div>

			{isPending ? (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{SKELETONS.map((key) => (
						<Card
							key={key}
							className="h-28 animate-pulse bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список лікарів.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Повторити
					</Button>
				</Card>
			) : vets.length === 0 ? (
				<EmptyState
					icon={Stethoscope}
					title="Немає доступних лікарів"
					description="На жаль, для обраної послуги зараз немає вільних спеціалістів. Спробуйте обрати іншу послугу."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{vets.map((vet) => {
						const vetId = getVetId(vet)
						const isSelected = selectedVetId === vetId
						const tags = Array.isArray(vet.tags) ? vet.tags.slice(0, 3) : []
						const rating = Number(vet.avgRating || vet.rating || 0)

						return (
							<button
								key={vetId}
								type="button"
								onClick={() => onSelect(vet)}
								aria-pressed={isSelected}
								className={cn(
									'flex h-full w-full cursor-pointer flex-col gap-3 rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
									isSelected
										? 'border-primary bg-primary-soft/50 shadow-xs'
										: 'border-border-subtle bg-surface hover:border-border-strong hover:bg-subtle/40'
								)}
							>
								<div className="flex items-start gap-3.5">
									<VetAvatar vet={vet} />

									<div className="min-w-0 flex-1 space-y-1">
										<h3 className="truncate text-base font-bold text-ink">
											{getVetName(vet)}
										</h3>
										{vet.specialization ? (
											<p className="truncate text-xs text-ink-muted">
												{vet.specialization}
											</p>
										) : null}
										<div className="flex items-center gap-1.5 text-xs tabular-nums">
											<Star
												aria-hidden="true"
												className="h-3.5 w-3.5 fill-accent text-accent"
											/>
											<span className="font-semibold text-ink">
												{rating > 0 ? rating.toFixed(1) : 'Новий'}
											</span>
											{vet.reviewCount > 0 ? (
												<span className="text-ink-faint">
													({vet.reviewCount})
												</span>
											) : null}
										</div>
									</div>

									<span
										className={cn(
											'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition',
											isSelected
												? 'border-primary bg-primary text-primary-foreground'
												: 'border-border-strong bg-surface text-transparent'
										)}
									>
										<Check
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
									</span>
								</div>

								{tags.length > 0 ? (
									<div className="flex flex-wrap gap-1.5">
										{tags.map((tagItem) => {
											const tag = tagItem?.tag || tagItem
											if (!tag?.name) return null
											return (
												<Badge
													key={tag.id || tag.name}
													variant="neutral"
													size="sm"
												>
													{tag.name}
												</Badge>
											)
										})}
									</div>
								) : null}
							</button>
						)
					})}
				</div>
			)}
		</div>
	)
}

export default VetStep