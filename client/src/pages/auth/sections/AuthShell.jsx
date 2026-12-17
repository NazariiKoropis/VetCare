// External libraries
import { CheckCircle2, Info } from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import Badge from '@ui/Badge.jsx'
import Card from '@ui/Card.jsx'

// Local modules & styles
import heroTitle from '@assets/heroTitle.jpg'

const AUTH_HIGHLIGHTS = [
	'Онлайн-запис у 15-хвилинній сітці без очікування на лінії',
	'Цифрова медкартка, призначення та результати обстежень завжди під рукою',
	'Історія прийомів і нагадування про заплановані візити в єдиному кабінеті',
]

const getRedirectNotice = (from) => {
	const pathname = from?.pathname
	if (!pathname) return ''

	if (pathname.startsWith(ROUTES.CLIENT.BOOKING)) {
		return 'Увійдіть або створіть акаунт, щоб завершити запис на прийом.'
	}

	if (
		pathname.startsWith(ROUTES.CLIENT.ROOT) ||
		pathname.startsWith(ROUTES.VET.ROOT) ||
		pathname.startsWith(ROUTES.ADMIN.ROOT)
	) {
		return 'Увійдіть у свій акаунт, щоб продовжити роботу в кабінеті.'
	}

	return ''
}

function AuthShell({ title, subtitle, from = null, footer = null, children }) {
	const redirectNotice = getRedirectNotice(from)

	return (
		<section className="bg-page">
			<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
				<div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
					<div className="hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
						<Card
							padding="lg"
							className="flex h-full flex-col justify-between gap-6 bg-subtle"
						>
							<div className="space-y-5">
								<Badge
									variant="primary"
									size="md"
									className="font-semibold"
								>
									Клініка VetCare
								</Badge>

								<div className="space-y-3">
									<h2 className="text-2xl font-bold leading-snug tracking-tight text-ink xl:text-3xl">
										Спокійна турбота про здоровʼя вашого улюбленця
									</h2>
									<p className="text-sm leading-relaxed text-ink-muted xl:text-base">
										Особистий кабінет обʼєднує запис до лікарів, профілі тварин
										та прозору медичну історію без паперових довідок.
									</p>
								</div>

								<ul className="space-y-3 pt-1">
									{AUTH_HIGHLIGHTS.map((item) => (
										<li
											key={item}
											className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
										>
											<CheckCircle2
												aria-hidden="true"
												className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary"
											/>
											<span>{item}</span>
										</li>
									))}
								</ul>
							</div>

							<div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs">
								<img
									src={heroTitle}
									alt="Ветеринарний лікар VetCare проводить огляд домашнього улюбленця"
									className="aspect-16/10 w-full object-cover object-center"
								/>
							</div>
						</Card>
					</div>

					<div className="mx-auto flex w-full max-w-md flex-col justify-center lg:col-span-6 lg:max-w-none">
						<Card
							padding="lg"
							className="w-full"
						>
							<div>
								<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
									{title}
								</h1>
								{subtitle ? (
									<p className="mt-2 text-sm leading-relaxed text-ink-muted">
										{subtitle}
									</p>
								) : null}
							</div>

							{redirectNotice ? (
								<div
									role="status"
									className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary-soft/60 px-3.5 py-3 text-sm text-ink"
								>
									<Info
										aria-hidden="true"
										className="mt-0.5 h-4 w-4 shrink-0 text-primary"
									/>
									<span>{redirectNotice}</span>
								</div>
							) : null}

							{children}

							{footer ? (
								<div className="mt-6 border-t border-border-subtle pt-5 text-center text-sm text-ink-muted">
									{footer}
								</div>
							) : null}
						</Card>
					</div>
				</div>
			</div>
		</section>
	)
}

export default AuthShell
