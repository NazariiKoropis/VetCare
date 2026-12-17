// External libraries
import { ArrowRight } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'

// Local modules & styles
import heroTitle from '@assets/heroTitle.jpg'

function AboutHero() {
	return (
		<section className="bg-page">
			<div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
				<div className="lg:col-span-6">
					<Badge
						variant="primary"
						size="md"
						className="font-semibold"
					>
						Про клініку VetCare
					</Badge>

					<h1 className="mt-5 text-3xl font-bold leading-[1.14] tracking-tight text-ink sm:text-5xl">
						Доказова ветеринарна медицина без стресу для вашого улюбленця
					</h1>

					<p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
						VetCare створено як спокійний простір турботи, де сучасні
						ветеринарні протоколи поєднуються зі зручним онлайн-записом,
						чесними цінами та прозорою цифровою історією здоровʼя кожної
						тварини.
					</p>

					<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
						<Button
							type="link"
							to={ROUTES.CLIENT.BOOKING}
							size="lg"
							rightIcon={<ArrowRight className="h-4 w-4" />}
							className="w-full text-sm font-semibold sm:w-auto"
						>
							Записатися на прийом
						</Button>

						<Button
							type="link"
							to={ROUTES.VETS}
							variant="outline"
							size="lg"
							className="w-full border-border-subtle text-sm font-semibold shadow-2xs hover:border-border-strong sm:w-auto"
						>
							Познайомитися з лікарями
						</Button>
					</div>
				</div>

				<div className="lg:col-span-6">
					<div className="animate-hero-card-in motion-reduce:animate-none overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm sm:rounded-3xl">
						<img
							src={heroTitle}
							alt="Ветеринарний лікар VetCare дбайливо оглядає домашнього улюбленця"
							className="aspect-4/3 w-full object-cover object-center"
						/>
					</div>
				</div>
			</div>
		</section>
	)
}

export default AboutHero
