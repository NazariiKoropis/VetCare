// External libraries
import { BriefcaseMedical } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'
import { getHexBadgeStyle } from '@utils/color-badge.js'
import { formatDuration, formatPrice } from '@utils/formatters.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function VetServicesSection({
	services,
	isStaffUser,
	buildBookingUrl,
	onBookService,
}) {
	return (
		<section aria-labelledby="vet-services-heading">
			<div className="mb-4 flex items-center justify-between gap-2">
				<h2
					id="vet-services-heading"
					className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
				>
					Послуги лікаря
				</h2>
				<span className="text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
					{services.length} доступно
				</span>
			</div>

			{services.length === 0 ? (
				<EmptyState
					icon={BriefcaseMedical}
					title="Послуги ще не призначені"
					description="Адміністратор клініки незабаром оновить перелік послуг для цього спеціаліста."
				/>
			) : (
				<div className="space-y-3">
					{services.map((service) => {
						const categoryName =
							typeof service.category === 'string'
								? service.category
								: service.category?.name || ''
						const categoryColor =
							typeof service.category === 'object'
								? service.category?.color
								: ''
						const customCategoryStyle = getHexBadgeStyle(categoryColor)

						return (
							<Card
								key={service.id}
								padding="md"
								className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
							>
								<div className="min-w-0 flex-1 space-y-2">
									<div className="flex flex-wrap items-center gap-2">
										<h3 className="text-base font-bold tracking-tight text-ink">
											{service.title}
										</h3>
										{categoryName ? (
											<Badge
												variant={customCategoryStyle ? 'neutral' : 'primary'}
												size="sm"
												style={customCategoryStyle}
												className={cn(
													'font-semibold',
													customCategoryStyle && 'border'
												)}
											>
												{categoryName}
											</Badge>
										) : null}
									</div>

									{service.description ? (
										<p className="text-sm leading-relaxed text-ink-muted">
											{service.description}
										</p>
									) : null}
								</div>

								<div className="flex shrink-0 items-center justify-between gap-4 border-t border-border-subtle pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
									<div className="text-left sm:text-right tabular-nums">
										<p className="text-lg font-bold tracking-tight text-ink">
											{formatPrice(service.price, 'грн')}
										</p>
										<p className="text-xs text-ink-muted">
											{formatDuration(service.durationMinutes)}
										</p>
									</div>

									{!isStaffUser ? (
										<Button
											type="link"
											to={buildBookingUrl({ serviceId: service.id })}
											size="sm"
											variant="secondary"
											onClick={() => onBookService(service)}
											className="border-transparent bg-primary-soft px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
										>
											Записатися
										</Button>
									) : null}
								</div>
							</Card>
						)
					})}
				</div>
			)}
		</section>
	)
}

export default VetServicesSection
