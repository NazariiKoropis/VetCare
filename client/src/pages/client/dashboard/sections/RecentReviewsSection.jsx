// External libraries
import { MessageSquare, Pencil, RefreshCw, Star } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const getVetName = (vet) =>
	[vet?.user?.firstName, vet?.user?.lastName].filter(Boolean).join(' ').trim() ||
	'Ветеринар'

function RecentReviewsSection({
	reviews,
	isPending,
	isError,
	error,
	onRefetch,
	onEditReview,
}) {
	return (
		<section
			aria-labelledby="recent-reviews-heading"
			className="space-y-4"
		>
			<div className="flex items-center justify-between gap-2">
				<h2
					id="recent-reviews-heading"
					className="text-xl font-bold tracking-tight text-ink"
				>
					Мої останні відгуки
				</h2>
				<Button
					type="link"
					to={ROUTES.CLIENT.APPOINTMENTS}
					variant="ghost"
					size="sm"
					className="text-primary"
				>
					Записи
				</Button>
			</div>

			{isPending ? (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2 animate-pulse">
					<Card className="h-32 bg-subtle/60" />
					<Card className="h-32 bg-subtle/60" />
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити ваші відгуки.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={onRefetch}
					>
						Повторити
					</Button>
				</Card>
			) : reviews.length === 0 ? (
				<EmptyState
					icon={MessageSquare}
					title="Відгуків поки немає"
					description="Після завершеного візиту ви зможете оцінити роботу лікаря у розділі «Мої записи»."
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{reviews.map((review) => {
						const services = Array.isArray(review.services)
							? review.services
							: []

						return (
							<Card
								key={review.id}
								padding="md"
								className="flex h-full flex-col gap-3"
							>
								<div className="flex items-start justify-between gap-2">
									<div className="min-w-0">
										<p className="truncate text-sm font-bold text-ink">
											{getVetName(review.vet)}
										</p>
										<p className="text-xs text-ink-faint tabular-nums">
											{formatDate(review.createdAt)}
										</p>
									</div>

									<div className="flex shrink-0 items-center gap-2">
										<span className="inline-flex items-center gap-1 text-sm font-semibold text-ink tabular-nums">
											<Star
												aria-hidden="true"
												className={cn('h-4 w-4 fill-accent text-accent')}
											/>
											{review.rating}
										</span>
										<Button
											size="sm"
											variant="ghost"
											aria-label="Редагувати відгук"
											onClick={() => onEditReview(review)}
											className="h-8 w-8 px-0 text-ink-muted hover:text-primary"
										>
											<Pencil
												aria-hidden="true"
												className="h-3.5 w-3.5"
											/>
										</Button>
									</div>
								</div>

								{review.title ? (
									<h3 className="text-sm font-bold text-ink">{review.title}</h3>
								) : null}

								{review.comment ? (
									<p className="flex-1 text-sm leading-relaxed text-ink-muted line-clamp-3">
										{review.comment}
									</p>
								) : (
									<div className="flex-1" />
								)}

								{services.length > 0 ? (
									<div className="flex flex-wrap gap-1.5">
										{services.map((svc) => (
											<Badge
												key={svc.id || svc.title}
												variant="neutral"
												size="sm"
											>
												{svc.title}
											</Badge>
										))}
									</div>
								) : null}
							</Card>
						)
					})}
				</div>
			)}
		</section>
	)
}

export default RecentReviewsSection
