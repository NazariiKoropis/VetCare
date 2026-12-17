// Components
import Card from '@ui/Card.jsx'

const BOOKING_STEPS = [
	{
		step: 1,
		title: 'Оберіть послугу',
		description:
			'Перегляньте каталог із точним описом, тривалістю та вартістю прийому.',
	},
	{
		step: 2,
		title: 'Оберіть лікаря',
		description:
			'Ознайомтеся зі спеціалізацією, навичками та відгуками інших власників.',
	},
	{
		step: 3,
		title: 'Дата та вільний слот',
		description:
			'Оберіть зручний день і 15-хвилинний інтервал у живому розкладі клініки.',
	},
	{
		step: 4,
		title: 'Улюбленець і підтвердження',
		description:
			'Оберіть картку тварини й отримайте миттєве підтвердження та нагадування.',
	},
]

function HowItWorks() {
	return (
		<section
			aria-labelledby="how-it-works-heading"
			className="border-t border-border-subtle bg-page"
		>
			<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
				<div>
					<h2
						id="how-it-works-heading"
						className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl"
					>
						Як працює онлайн-запис
					</h2>
					<p className="mt-2 text-sm text-ink-muted sm:text-base">
						Чотири прості кроки до візиту без очікування на лінії.
					</p>
				</div>

				<ol className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
					{BOOKING_STEPS.map(({ step, title, description }) => (
						<li key={step}>
							<Card
								padding="none"
								className="flex h-full flex-row items-start gap-3.5 p-4 sm:flex-col sm:gap-0 sm:p-6"
							>
								<span
									aria-hidden="true"
									className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground tabular-nums sm:mt-0 sm:h-9 sm:w-9 sm:text-sm"
								>
									{step}
								</span>

								<div className="min-w-0 flex-1 sm:mt-5">
									<h3 className="text-[15px] font-bold leading-snug tracking-tight text-ink sm:text-lg">
										{title}
									</h3>

									<p className="mt-1 text-[13px] leading-relaxed text-ink-muted sm:mt-2.5 sm:text-sm">
										{description}
									</p>
								</div>
							</Card>
						</li>
					))}
				</ol>
			</div>
		</section>
	)
}

export default HowItWorks
