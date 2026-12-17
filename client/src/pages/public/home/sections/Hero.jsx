// External libraries
import { CalendarCheck } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'

// Local modules & styles
import heroTitle from '@assets/heroTitle.jpg'

const HERO_METRICS = [
	{
		id: 'no-queues',
		value: '0 черг',
		label: 'Запис за 1 хвилину',
	},
	{
		id: 'fixed-price',
		value: '100%',
		label: 'Фіксований прайс',
	},
	{
		id: 'digital-card',
		value: '24/7',
		label: 'Цифрова медкартка',
	},
]

function Hero({ nearestSlotLabel = 'Сьогодні, 14:30' }) {
	return (
		<section className="relative overflow-x-clip bg-page">
			<div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
				<div className="lg:col-span-6">
					<h1 className="max-w-lg text-[2rem] font-bold leading-[1.14] tracking-tight text-ink sm:text-5xl sm:leading-[1.12] lg:text-[3.25rem]">
						Спокійна турбота про здоров&apos;я вашого улюбленця
					</h1>
					<p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-ink-muted sm:mt-5 sm:text-[17px]">
						Сучасна ветеринарна клініка з прозорими цінами, швидким
						онлайн-записом без телефонних черг та цифровою медкарткою, яка
						завжди під рукою.
					</p>

					<div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
						<Button
							type="link"
							to={ROUTES.VETS}
							size="lg"
							className="w-full text-sm font-semibold sm:w-auto"
						>
							Записатися на прийом
						</Button>
						<Button
							type="link"
							to={ROUTES.SERVICES}
							variant="outline"
							size="lg"
							className="w-full border-border-subtle text-sm font-semibold shadow-2xs hover:border-border-strong sm:w-auto"
						>
							Переглянути послуги
						</Button>
					</div>

					<dl className="sr-only md:not-sr-only md:mt-10 md:grid md:grid-cols-3 md:gap-6 md:border-t md:border-border-subtle md:pt-7">
						{HERO_METRICS.map(({ id, value, label }) => (
							<div
								key={id}
								className="flex flex-col-reverse"
							>
								<dt className="mt-1 text-xs leading-snug text-ink-muted sm:text-sm">
									{label}
								</dt>
								<dd className="text-xl font-bold tracking-tight text-ink tabular-nums sm:text-2xl">
									{value}
								</dd>
							</div>
						))}
					</dl>
				</div>

				<div className="lg:col-span-6">
					<div className="animate-hero-card-in motion-reduce:animate-none overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm sm:rounded-3xl">
						<img
							src={heroTitle}
							alt="Ветеринарний лікар дбайливо оглядає домашнього улюбленця"
							className="aspect-4/3 w-full object-cover object-center"
						/>
						<div className="flex items-center justify-between gap-3 border-t border-border-subtle bg-surface px-4 py-3 sm:px-5 sm:py-4">
							<div className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-ink sm:text-sm">
								<CalendarCheck
									aria-hidden="true"
									className="h-4 w-4 shrink-0 text-primary"
								/>
								<span className="truncate">
									<span className="sr-only sm:not-sr-only">
										Найближчий вільний слот:{' '}
									</span>
									{nearestSlotLabel}
								</span>
							</div>
							<Badge
								variant="primary"
								size="md"
								className="shrink-0 font-semibold"
							>
								<span className="sm:hidden">Вільно</span>
								<span className="hidden sm:inline">Онлайн</span>
							</Badge>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}

export default Hero
