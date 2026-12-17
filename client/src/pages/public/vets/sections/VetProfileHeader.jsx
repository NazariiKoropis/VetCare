// External libraries
import { useState } from 'react'
import { ArrowRight, Star } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { formatDate } from '@utils/formatters.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function VetProfileHeader({
	vet,
	fullName,
	initials,
	reviewsTotal,
	showReviewsCount,
	isStaffUser,
	bookingUrl,
	onBook,
}) {
	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)

	const resolvedPhotoUrl = getMediaUrl(vet.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const tags = Array.isArray(vet.tags) ? vet.tags : []
	const numericRating = Number(vet.rating)
	const hasRating = Number.isFinite(numericRating) && numericRating > 0

	return (
		<Card padding="lg">
			<div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
				<div className="flex flex-col gap-5 sm:flex-row sm:items-start">
					<div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-primary-soft sm:h-28 sm:w-28">
						{showPhoto ? (
							<img
								src={resolvedPhotoUrl}
								alt={fullName}
								onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
								className="h-full w-full object-cover"
							/>
						) : (
							<span className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary">
								{initials}
							</span>
						)}
					</div>

					<div className="min-w-0 space-y-3">
						<div>
							<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
								{fullName}
							</h1>
							{vet.specialization ? (
								<p className="mt-1 text-base font-medium text-ink-muted">
									{vet.specialization}
								</p>
							) : null}
						</div>

						<div className="flex flex-wrap items-center gap-3 text-sm tabular-nums">
							<span className="inline-flex items-center gap-1.5 font-semibold text-ink">
								<Star
									aria-hidden="true"
									className="h-4 w-4 fill-accent text-accent"
								/>
								<span>
									{hasRating ? numericRating.toFixed(1) : 'Новий лікар'}
								</span>
							</span>

							{showReviewsCount ? (
								<span className="text-ink-muted">({reviewsTotal} відгуків)</span>
							) : null}

							{vet.hireDate ? (
								<span className="text-ink-muted">
									· У команді з {formatDate(vet.hireDate)}
								</span>
							) : null}
						</div>

						{tags.length > 0 ? (
							<div className="flex flex-wrap gap-1.5 pt-0.5">
								{tags.map((tag) => {
									const customStyle = getHexBadgeStyle(tag.color)
									return (
										<Badge
											key={tag.id || tag.name}
											variant={customStyle ? 'neutral' : 'primary'}
											size="md"
											style={customStyle}
											className={cn('font-semibold', customStyle && 'border')}
										>
											{tag.name}
										</Badge>
									)
								})}
							</div>
						) : null}

						{vet.bio ? (
							<p className="max-w-2xl pt-1 text-sm leading-relaxed text-ink-muted sm:text-base">
								{vet.bio}
							</p>
						) : null}
					</div>
				</div>

				{!isStaffUser ? (
					<div className="shrink-0">
						<Button
							type="link"
							to={bookingUrl}
							size="lg"
							rightIcon={<ArrowRight className="h-4 w-4" />}
							onClick={onBook}
							className="w-full md:w-auto"
						>
							Записатися до лікаря
						</Button>
					</div>
				) : null}
			</div>
		</Card>
	)
}

export default VetProfileHeader
