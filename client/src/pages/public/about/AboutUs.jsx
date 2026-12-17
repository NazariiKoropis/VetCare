// External libraries
import {
	ArrowRight,
	CheckCircle2,
	Clock,
	FileHeart,
	HeartHandshake,
	ShieldCheck
} from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import LocationSection from '@shared/LocationSection.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

// Local modules & styles
import heroTitle from '@assets/heroTitle.jpg'

const CLINIC_PRINCIPLES = [
	{
		id: 'evidence-based',
		icon: ShieldCheck,
		title: 'Доказова медицина',
		description:
			'Лікування та діагностика виключно за сучасними міжнародними протоколами без зайвих призначень і «профілактичних» крапельниць.'
	},
	{
		id: 'stress-free',
		icon: HeartHandshake,
		title: 'Спокій без стресу',
		description:
			'Дбайливий огляд, тихі оглядові кімнати та адаптований підхід до собак і котів, щоб візит не перетворювався на випробування.'
	},
	{
		id: 'transparent-pricing',
		icon: Clock,
		title: 'Прозорість цін і часу',
		description:
			'Фіксована вартість у каталозі, точна 15-хвилинна сітка онлайн-запису та відсутність прихованих доплат на рецепції.'
	},
	{
		id: 'digital-record',
		icon: FileHeart,
		title: 'Цифрова медкартка',
		description:
			'Анамнез, діагноз, план лікування, рецепти та результати обстежень автоматично зберігаються в електронному кабінеті власника.'
	}
]

const CLINIC_STATS = [
	{
		id: 'visits',
		value: '5 000+',
		label: 'Проведених оглядів'
	},
	{
		id: 'slot-step',
		value: '15 хв',
		label: 'Точний крок запису'
	},
	{
		id: 'schedule',
		value: '7 днів',
		label: 'Працюємо щотижня'
	},
	{
		id: 'digital',
		value: '100%',
		label: 'Цифрових медкарт'
	}
]

const WORKFLOW_HIGHLIGHTS = [
	'Живий розклад лікарів без телефонного очікування та подвійних бронювань.',
	'Перегляд результатів УЗД, аналізів і призначень у захищеній електронній картці.',
	'Прозорий зворотний звʼязок і верифіковані відгуки після завершених прийомів.'
]

function AboutUs() {
	return (
		<>
			{/* 1. Hero section */}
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

			{/* 2. Key clinic stats */}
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

			{/* 3. Principles & approach */}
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

			{/* 4. Why choose us / Team workflow */}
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
							У VetCare працюють терапевти, хірурги, діагности та стоматологи,
							які постійно ведуть історію кожного пацієнта в єдиній системі. Ви
							обираєте послугу, лікаря й зручний слот за хвилину, а після
							прийому всі рекомендації та файли лишаються у вашому кабінеті.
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
								{WORKFLOW_HIGHLIGHTS.map(item => (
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

			{/* 5. Contacts & map (reusing shared LocationSection) */}
			<LocationSection
				showAboutButton={false}
				showEmail
				primaryActionTo={ROUTES.CLIENT.BOOKING}
				primaryActionLabel="Записатися на прийом"
				className="bg-page"
			/>
		</>
	)
}

export default AboutUs
