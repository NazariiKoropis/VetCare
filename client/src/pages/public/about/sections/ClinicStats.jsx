// Components
import Card from '@ui/Card.jsx'

const CLINIC_STATS = [
	{
		id: 'visits',
		value: '5 000+',
		label: 'Проведених оглядів',
	},
	{
		id: 'slot-step',
		value: '15 хв',
		label: 'Точний крок запису',
	},
	{
		id: 'schedule',
		value: '7 днів',
		label: 'Працюємо щотижня',
	},
	{
		id: 'digital',
		value: '100%',
		label: 'Цифрових медкарт',
	},
]

function ClinicStats() {
	return (
		<section
			aria-labelledby="about-stats-heading"
			className="border-t border-border-subtle bg-subtle"
		>
			<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
				<h2
					id="about-stats-heading"
					className="sr-only"
				>
					Ключові показники клініки
				</h2>

				<dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
					{CLINIC_STATS.map(({ id, value, label }) => (
						<Card
							key={id}
							padding="md"
							className="flex flex-col-reverse justify-center"
						>
							<dt className="mt-1.5 text-xs leading-snug text-ink-muted sm:text-sm">
								{label}
							</dt>
							<dd className="text-2xl font-bold tracking-tight text-primary tabular-nums sm:text-3xl">
								{value}
							</dd>
						</Card>
					))}
				</dl>
			</div>
		</section>
	)
}

export default ClinicStats
