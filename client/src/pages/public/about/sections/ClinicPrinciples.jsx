// External libraries
import { Clock, FileHeart, HeartHandshake, ShieldCheck } from 'lucide-react'

// Components
import Card from '@ui/Card.jsx'

const CLINIC_PRINCIPLES = [
	{
		id: 'evidence-based',
		icon: ShieldCheck,
		title: 'Доказова медицина',
		description:
			'Лікування та діагностика виключно за сучасними міжнародними протоколами без зайвих призначень і «профілактичних» крапельниць.',
	},
	{
		id: 'stress-free',
		icon: HeartHandshake,
		title: 'Спокій без стресу',
		description:
			'Дбайливий огляд, тихі оглядові кімнати та адаптований підхід до собак і котів, щоб візит не перетворювався на випробування.',
	},
	{
		id: 'transparent-pricing',
		icon: Clock,
		title: 'Прозорість цін і часу',
		description:
			'Фіксована вартість у каталозі, точна 15-хвилинна сітка онлайн-запису та відсутність прихованих доплат на рецепції.',
	},
	{
		id: 'digital-record',
		icon: FileHeart,
		title: 'Цифрова медкартка',
		description:
			'Анамнез, діагноз, план лікування, рецепти та результати обстежень автоматично зберігаються в електронному кабінеті власника.',
	},
]

function ClinicPrinciples() {
	return (
		<section
			aria-labelledby="about-principles-heading"
			className="border-t border-border-subtle bg-page"
		>
			<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
				<div className="max-w-2xl">
					<h2
						id="about-principles-heading"
						className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
					>
						Наші принципи та підхід
					</h2>
					<p className="mt-2 text-sm text-ink-muted sm:text-base">
						Кожне рішення в клініці побудовано навколо безпеки пацієнта і
						передбачуваного сервісу для власника.
					</p>
				</div>

				<div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
					{CLINIC_PRINCIPLES.map(({ id, icon: Icon, title, description }) => (
						<Card
							key={id}
							className="flex h-full flex-col"
						>
							<span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
								<Icon
									aria-hidden="true"
									className="h-5 w-5"
								/>
							</span>

							<h3 className="mt-5 text-base font-bold leading-snug tracking-tight text-ink sm:text-lg">
								{title}
							</h3>

							<p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
								{description}
							</p>
						</Card>
					))}
				</div>
			</div>
		</section>
	)
}

export default ClinicPrinciples
