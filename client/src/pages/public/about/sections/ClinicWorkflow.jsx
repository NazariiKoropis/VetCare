// External libraries
import { ArrowRight, CheckCircle2 } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const WORKFLOW_HIGHLIGHTS = [
	'Живий розклад лікарів без телефонного очікування та подвійних бронювань.',
	'Перегляд результатів УЗД, аналізів і призначень у захищеній електронній картці.',
	'Прозорий зворотний звʼязок і верифіковані відгуки після завершених прийомів.',
]

function ClinicWorkflow() {
	return (
		<section
			aria-labelledby="about-team-workflow-heading"
			className="border-t border-border-subtle bg-subtle"
		>
			<div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
				<div className="lg:col-span-6">
					<Badge
						variant="accent"
						size="md"
						className="font-semibold"
					>
						Команда і сервіс
					</Badge>

					<h2
						id="about-team-workflow-heading"
						className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
					>
						Продуманий шлях від запису до висновку
					</h2>

					<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
						У VetCare працюють терапевти, хірурги, діагности та стоматологи, які
						постійно ведуть історію кожного пацієнта в єдиній системі. Ви
						обираєте послугу, лікаря й зручний слот за хвилину, а після прийому
						всі рекомендації та файли лишаються у вашому кабінеті.
					</p>

					<div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
						<Button
							type="link"
							to={ROUTES.SERVICES}
							rightIcon={<ArrowRight className="h-4 w-4" />}
							className="w-full sm:w-auto"
						>
							Переглянути послуги
						</Button>

						<Button
							type="link"
							to={ROUTES.VETS}
							variant="outline"
							className="w-full sm:w-auto"
						>
							Команда лікарів
						</Button>
					</div>
				</div>

				<div className="lg:col-span-6">
					<Card
						padding="lg"
						className="space-y-4"
					>
						<h3 className="text-lg font-bold tracking-tight text-ink">
							Чому власники обирають VetCare
						</h3>

						<ul className="space-y-3.5">
							{WORKFLOW_HIGHLIGHTS.map((item) => (
								<li
									key={item}
									className="flex items-start gap-3"
								>
									<CheckCircle2
										aria-hidden="true"
										className="mt-0.5 h-5 w-5 shrink-0 text-primary"
									/>
									<span className="text-sm leading-relaxed text-ink-muted sm:text-base">
										{item}
									</span>
								</li>
							))}
						</ul>
					</Card>
				</div>
			</div>
		</section>
	)
}

export default ClinicWorkflow
