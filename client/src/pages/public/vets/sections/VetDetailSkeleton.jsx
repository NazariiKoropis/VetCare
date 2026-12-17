// Components
import Card from '@ui/Card.jsx'

function VetDetailSkeleton() {
	return (
		<div
			aria-busy="true"
			aria-label="Завантаження профілю лікаря"
			className="space-y-6 animate-pulse"
		>
			<div className="h-9 w-36 rounded-xl bg-subtle" />
			<Card padding="lg">
				<div className="flex flex-col gap-6 sm:flex-row sm:items-center">
					<div className="h-24 w-24 shrink-0 rounded-full bg-subtle" />
					<div className="flex-1 space-y-3">
						<div className="h-7 w-56 rounded-lg bg-subtle" />
						<div className="h-4 w-44 rounded bg-subtle" />
						<div className="flex gap-2">
							<div className="h-6 w-20 rounded-full bg-subtle" />
							<div className="h-6 w-24 rounded-full bg-subtle" />
						</div>
					</div>
				</div>
			</Card>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div className="space-y-4 lg:col-span-8">
					<div className="h-48 rounded-2xl bg-subtle" />
					<div className="h-48 rounded-2xl bg-subtle" />
				</div>
				<div className="h-64 rounded-2xl bg-subtle lg:col-span-4" />
			</div>
		</div>
	)
}

export default VetDetailSkeleton
