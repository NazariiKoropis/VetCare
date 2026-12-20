// External libraries
import { PawPrint, RefreshCw } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import PetCard from '@components/pets/PetCard.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

function RecentPetsSection({
	pets,
	isPending,
	isError,
	error,
	onRefetch,
	onAddPet,
}) {
	return (
		<section
			aria-labelledby="recent-pets-heading"
			className="space-y-4"
		>
			<div className="flex items-center justify-between gap-2">
				<h2
					id="recent-pets-heading"
					className="text-xl font-bold tracking-tight text-ink"
				>
					Мої улюбленці
				</h2>
				<Button
					type="link"
					to={ROUTES.CLIENT.PETS}
					variant="ghost"
					size="sm"
					className="text-primary"
				>
					Усі тварини
				</Button>
			</div>

			{isPending ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-pulse">
					<Card className="h-24 bg-subtle/60" />
					<Card className="h-24 bg-subtle/60" />
					<Card className="h-24 bg-subtle/60" />
				</div>
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити тварин.')}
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
			) : pets.length === 0 ? (
				<EmptyState
					icon={PawPrint}
					title="Ви ще не додали улюбленців"
					description="Створіть картку тварини, щоб швидко записуватися до ветеринарів."
					actionLabel="Додати улюбленця"
					onAction={onAddPet}
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					{pets.map((pet) => (
						<PetCard
							key={pet.id}
							pet={pet}
							compact
							showActions={false}
						/>
					))}
				</div>
			)}
		</section>
	)
}

export default RecentPetsSection
