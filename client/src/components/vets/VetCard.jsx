// External libraries
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'

// State & schemas
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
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
	showBio = false,
	showServices = false,
	maxVisibleServices = 2,
	showBookButton = true,
	showDetailButton = false,
	useTagColors = false,
	selectedService = null,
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

	const bookingParams = new URLSearchParams()
	if (vetId) bookingParams.set('vetId', vetId)
	if (selectedService?.id) bookingParams.set('serviceId', selectedService.id)
	const bookingQuery = bookingParams.toString()
	const bookingPath = bookingQuery
		? `${ROUTES.CLIENT.BOOKING}?${bookingQuery}`
		: ROUTES.CLIENT.BOOKING

	const resolvedPhotoUrl = getMediaUrl(vet?.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const tags = Array.isArray(vet?.tags) ? vet.tags : []
	const visibleTags = tags.slice(0, maxVisibleTags)
	const hiddenTagsCount = Math.max(0, tags.length - visibleTags.length)

	const services = Array.isArray(vet?.services) ? vet.services : []
	const visibleServices = showServices
		? services.slice(0, maxVisibleServices)
		: []
	const hiddenServicesCount = showServices
		? Math.max(0, services.length - visibleServices.length)
		: 0

	const numericRating = Number(vet?.rating)
	const hasRating = Number.isFinite(numericRating) && numericRating > 0

	const handleBookClick = () => {
		useBookingStore.getState().prefillBooking({
			vet,
			service: selectedService || null,
		})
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

			{showBio && vet?.bio ? (
				<p className="mt-3 text-sm leading-relaxed text-ink-muted line-clamp-2">
					{vet.bio}
				</p>
			) : null}

			<div className="mt-4 flex flex-wrap content-start items-center gap-1.5">
				{visibleTags.map((tag, index) => {
					const customTagStyle = useTagColors
						? getHexBadgeStyle(tag.color)
						: undefined

					return (
						<Badge
							key={tag.id || tag.name}
							variant={
								customTagStyle ? 'neutral' : index === 0 ? 'primary' : 'neutral'
							}
							size="sm"
							style={customTagStyle}
							className={cn('font-medium', customTagStyle && 'border')}
						>
							{tag.name}
						</Badge>
					)
				})}
				{hiddenTagsCount > 0 ? (
					<Badge
						variant="neutral"
						size="sm"
					>
						+{hiddenTagsCount}
					</Badge>
				) : null}
			</div>

			{showServices && visibleServices.length > 0 ? (
				<div className="mt-3 flex flex-1 flex-wrap content-start items-center gap-1.5">
					{visibleServices.map((svc) => (
						<span
							key={svc.id || svc.title}
							className="max-w-full truncate rounded-lg border border-border-subtle bg-subtle px-2 py-0.5 text-xs text-ink-muted"
						>
							{svc.title}
						</span>
					))}
					{hiddenServicesCount > 0 ? (
						<span className="rounded-lg border border-border-subtle bg-subtle px-2 py-0.5 text-xs font-medium text-ink-faint tabular-nums">
							+{hiddenServicesCount}
						</span>
					) : null}
				</div>
			) : (
				<div className="flex-1" />
			)}

			<div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-border-subtle pt-4">
				<div className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
					<Star
						aria-hidden="true"
						className="h-4 w-4 shrink-0 fill-accent text-accent"
					/>
					<span
						className={hasRating ? 'text-ink' : 'font-medium text-ink-muted'}
					>
						{hasRating ? numericRating.toFixed(1) : 'Новий'}
					</span>
				</div>

				<div className="flex items-center gap-2">
					{showDetailButton ? (
						<Button
							type="link"
							to={profilePath}
							size="sm"
							variant="outline"
							className="px-3 font-semibold"
						>
							Детальніше
						</Button>
					) : null}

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
					) : !showDetailButton ? (
						<Button
							type="link"
							to={profilePath}
							size="sm"
							variant="outline"
							className="px-4 font-semibold"
						>
							Профіль
						</Button>
					) : null}
				</div>
			</div>

			{footer ? <div className="mt-4">{footer}</div> : null}
		</Card>
	)
}

export default VetCard
