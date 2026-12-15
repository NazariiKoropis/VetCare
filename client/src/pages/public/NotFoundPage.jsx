// External libraries
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Compass, Home, LayoutDashboard } from 'lucide-react'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { getDefaultRouteByRole } from '@utils/navigation.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function NotFoundPage() {
	const navigate = useNavigate()
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const user = useAuthStore((state) => state.user)

	const hasWorkspace = Boolean(isAuthenticated && user?.role)
	const workspaceRoute = hasWorkspace
		? getDefaultRouteByRole(user.role)
		: ROUTES.HOME

	return (
		<section className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-2xl items-center justify-center px-4 py-12">
			<Card
				padding="lg"
				className="w-full text-center"
			>
				<div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
					<Compass
						aria-hidden="true"
						className="h-7 w-7"
					/>
				</div>

				<Badge
					variant="accent"
					className="mb-3 tabular-nums"
				>
					Помилка 404
				</Badge>

				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Сторінку не знайдено
				</h1>

				<p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
					Можливо, посилання застаріло, адресу введено з помилкою або запитану
					сторінку було переміщено.
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					{hasWorkspace ? (
						<>
							<Button
								type="link"
								to={workspaceRoute}
							>
								<LayoutDashboard
									aria-hidden="true"
									className="h-4 w-4"
								/>
								<span>Перейти до кабінету</span>
							</Button>

							<Button
								type="link"
								to={ROUTES.HOME}
								variant="outline"
							>
								<Home
									aria-hidden="true"
									className="h-4 w-4"
								/>
								<span>На головну</span>
							</Button>
						</>
					) : (
						<>
							<Button
								type="link"
								to={ROUTES.HOME}
							>
								<Home
									aria-hidden="true"
									className="h-4 w-4"
								/>
								<span>На головну</span>
							</Button>

							<Button
								variant="outline"
								onClick={() => navigate(-1)}
							>
								<ArrowLeft
									aria-hidden="true"
									className="h-4 w-4"
								/>
								<span>Повернутися назад</span>
							</Button>
						</>
					)}
				</div>
			</Card>
		</section>
	)
}

export default NotFoundPage
