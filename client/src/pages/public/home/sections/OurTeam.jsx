// External libraries
import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw, Users } from 'lucide-react'

// API & hooks
import { useVets } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import VetCard from '@components/vets/VetCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const SKELETON_ITEMS = ['vet-1', 'vet-2', 'vet-3', 'vet-4']

function OurTeamSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження команди лікарів"
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
		>
			{SKELETON_ITEMS.map((itemKey) => (
				<Card
					key={itemKey}
					className="flex h-full flex-col animate-pulse"
				>
					<div className="flex items-center gap-3.5">
						<div className="h-14 w-14 shrink-0 rounded-full bg-subtle" />
						<div className="min-w-0 flex-1 space-y-2">
							<div className="h-4 w-3/4 rounded bg-subtle" />
							<div className="h-3.5 w-1/2 rounded bg-subtle" />
						</div>
					</div>
					<div className="mt-5 flex flex-1 gap-1.5">
						<div className="h-5 w-16 rounded-full bg-subtle" />
						<div className="h-5 w-20 rounded-full bg-subtle" />
					</div>
					<div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
						<div className="h-4 w-12 rounded bg-subtle" />
						<div className="h-8 w-24 rounded-lg bg-subtle" />
					</div>
				</Card>
			))}
		</div>
	)
}

function OurTeam() {
	const userRole = useAuthStore((state) => state.user?.role)
	const canBook = userRole !== ROLES.VET && userRole !== ROLES.ADMIN

	const { data, isLoading, isError, error, refetch } = useVets({
		page: 1,
		limit: 4,
		sortBy: 'rating',
		sortOrder: 'desc',
	})

	const vets = data?.data?.vets ?? []

	return (
		<section
			aria-labelledby="our-team-heading"
			className="border-t border-border-subtle bg-subtle"
		>
			<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h2
							id="our-team-heading"
							className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
						>
							Наша команда лікарів
						</h2>
						<p className="mt-2 text-sm text-ink-muted sm:text-base">
							Досвідчені фахівці, які знаходять спокійний підхід до кожного
							хвостика.
						</p>
					</div>

					<Link
						to={ROUTES.VETS}
						className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-hover focus:outline-none focus-visible:underline sm:self-end"
					>
						<span>Усі лікарі</span>
						<ArrowRight
							aria-hidden="true"
							className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
						/>
					</Link>
				</div>

				<div className="mt-8">
					{isLoading ? (
						<OurTeamSkeleton />
					) : isError ? (
						<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
							<p className="text-sm text-ink-muted">
								{getErrorMessage(
									error,
									'Не вдалося завантажити команду лікарів.'
								)}
							</p>
							<Button
								variant="outline"
								size="sm"
								leftIcon={<RefreshCw className="h-4 w-4" />}
								onClick={() => refetch()}
							>
								Спробувати ще раз
							</Button>
						</Card>
					) : vets.length === 0 ? (
						<EmptyState
							icon={Users}
							title="Команда лікарів формується"
							description="Незабаром тут з'являться профілі наших спеціалістів."
						/>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
							{vets.map((vet) => (
								<VetCard
									key={vet.userId}
									vet={vet}
									showBookButton={canBook}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	)
}

export default OurTeam
