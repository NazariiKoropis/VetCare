// External libraries
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const getVetFullName = (vet) => {
	const fullName = [vet?.user?.firstName, vet?.user?.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || 'Ветеринар'
}

const getVetInitials = (vet) => {
	const first = vet?.user?.firstName?.trim()?.charAt(0) || ''
	const last = vet?.user?.lastName?.trim()?.charAt(0) || ''
	const initials = `${first}${last}`.toUpperCase()

	return initials || 'ВЛ'
}

function VetCard({
	vet,
	maxVisibleTags = 2,
	showBookButton = true,
	onBook,
	footer = null,
	className,
	...props
}) {
	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)

	const vetId = vet?.userId || vet?.id || ''
	const fullName = getVetFullName(vet)
	const initials = getVetInitials(vet)
	const profilePath = vetId
		? `${ROUTES.VETS}/${encodeURIComponent(vetId)}`
		: ROUTES.VETS
	const bookingPath = vetId
		? `${ROUTES.CLIENT.BOOKING}?vetId=${encodeURIComponent(vetId)}`
		: ROUTES.CLIENT.BOOKING

	const resolvedPhotoUrl = getMediaUrl(vet?.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const tags = Array.isArray(vet?.tags) ? vet.tags : []
	const visibleTags = tags.slice(0, maxVisibleTags)
	const hiddenTagsCount = Math.max(0, tags.length - visibleTags.length)

	const numericRating = Number(vet?.rating)
	const hasRating = Number.isFinite(numericRating) && numericRating > 0

	const handleBookClick = () => {
		useBookingStore.getState().prefillBooking({ vet })
		onBook?.(vet)
	}

	return (
		<Card
			hover
			className={cn('flex h-full flex-col', className)}
			{...props}
		>
			<div className="flex items-center gap-3.5">
				<Link
					to={profilePath}
					aria-label={fullName}
					className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
				>
					<div className="h-14 w-14 overflow-hidden rounded-full border border-border-subtle bg-primary-soft">
						{showPhoto ? (
							<img
								src={resolvedPhotoUrl}
								alt={fullName}
								loading="lazy"
								onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
								className="h-full w-full object-cover"
							/>
						) : (
							<span className="flex h-full w-full items-center justify-center text-sm font-semibold text-primary">
								{initials}
							</span>
						)}
					</div>
				</Link>

				<div className="min-w-0 flex-1">
					<h3 className="truncate text-base font-bold leading-snug tracking-tight text-ink">
						<Link
							to={profilePath}
							className="transition-colors duration-150 hover:text-primary focus:outline-none focus-visible:underline"
						>
							{fullName}
						</Link>
					</h3>
					{vet?.specialization ? (
						<p className="mt-0.5 truncate text-sm text-ink-muted">
							{vet.specialization}
						</p>
					) : null}
				</div>
			</div>

			<div className="mt-5 flex flex-1 flex-wrap content-start items-center gap-1.5">
				{visibleTags.map((tag, index) => (
					<Badge
						key={tag.id || tag.name}
						variant={index === 0 ? 'primary' : 'neutral'}
						size="sm"
						className="font-medium"
					>
						{tag.name}
					</Badge>
				))}
				{hiddenTagsCount > 0 ? (
					<Badge
						variant="neutral"
						size="sm"
					>
						+{hiddenTagsCount}
					</Badge>
				) : null}
			</div>

			<div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
				<div className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
					<Star
						aria-hidden="true"
						className="h-4 w-4 shrink-0 fill-accent text-accent"
					/>
					<span className={hasRating ? 'text-ink' : 'font-medium text-ink-muted'}>
						{hasRating ? numericRating.toFixed(1) : 'Новий'}
					</span>
				</div>

				{showBookButton ? (
					<Button
						type="link"
						to={bookingPath}
						onClick={handleBookClick}
						size="sm"
						variant="secondary"
						className="border-transparent bg-primary-soft px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
					>
						Записатися
					</Button>
				) : (
					<Button
						type="link"
						to={profilePath}
						size="sm"
						variant="outline"
						className="px-4 font-semibold"
					>
						Профіль
					</Button>
				)}
			</div>

			{footer ? <div className="mt-4">{footer}</div> : null}
		</Card>
	)
}

export default VetCard
