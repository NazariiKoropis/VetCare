// External libraries
import { MessageSquare, RefreshCw, Star } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Pagination from '@ui/Pagination.jsx'

const getAuthorName = (user) => {
	const fullName = [user?.firstName, user?.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || 'Клієнт клініки'
}

function VetReviewsSection({
	reviews,
	pagination,
	isPending,
	isError,
	error,
	isPlaceholderData,
	onRefetch,
	onPageChange,
}) {
	return (
		<section aria-labelledby="vet-reviews-heading">
			<div className="mb-4 flex items-center justify-between gap-2">
				<h2
					id="vet-reviews-heading"
					className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
				>
					Відгуки власників
				</h2>
				{!isPending && !isError ? (
					<span className="text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
						Усього: {pagination.total}
					</span>
				) : null}
			</div>

			{isPending ? (
				<div className="space-y-3 animate-pulse">
					<div className="h-32 rounded-2xl bg-subtle" />
					<div className="h-32 rounded-2xl bg-subtle" />
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити відгуки.')}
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
					description="Відгук можна залишити в особистому кабінеті після завершеного прийому у цього спеціаліста."
				/>
			) : (
				<div className="space-y-4">
					<div
						className={cn(
							'space-y-3 transition-opacity duration-150',
							isPlaceholderData && 'opacity-65'
						)}
					>
						{reviews.map((review) => {
							const reviewServices = Array.isArray(review.services)
								? review.services
								: []

							return (
								<Card
									key={review.id}
									padding="md"
									className="space-y-3"
								>
									<div className="flex flex-wrap items-start justify-between gap-2">
										<div>
											<p className="text-sm font-semibold text-ink">
												{getAuthorName(review.user)}
											</p>
											<p className="text-xs text-ink-faint tabular-nums">
												{formatDate(review.createdAt)}
											</p>
										</div>

										<div
											aria-label={`Оцінка ${review.rating} з 5`}
											className="inline-flex items-center gap-1 text-sm font-semibold text-ink tabular-nums"
										>
											{Array.from({ length: 5 }, (_, index) => (
												<Star
													key={index}
													aria-hidden="true"
													className={cn(
														'h-4 w-4',
														index < Number(review.rating)
															? 'fill-accent text-accent'
															: 'text-border-strong'
													)}
												/>
											))}
											<span className="ml-1">{review.rating}</span>
										</div>
									</div>

									{review.title ? (
										<h3 className="text-sm font-bold text-ink sm:text-base">
											{review.title}
										</h3>
									) : null}

									{review.comment ? (
										<p className="text-sm leading-relaxed text-ink-muted">
											{review.comment}
										</p>
									) : null}

									{reviewServices.length > 0 ? (
										<div className="flex flex-wrap gap-1.5 pt-1">
											{reviewServices.map((svc) => (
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

					{pagination.totalPages > 1 ? (
						<Pagination
							page={pagination.page}
							totalPages={pagination.totalPages}
							disabled={isPlaceholderData}
							onPageChange={onPageChange}
						/>
					) : null}
				</div>
			)}
		</section>
	)
}

export default VetReviewsSection
