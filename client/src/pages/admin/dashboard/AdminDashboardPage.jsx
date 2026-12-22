// External libraries
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
	ArrowRight,
	CalendarCheck,
	CalendarClock,
	CheckCircle2,
	ClipboardList,
	MessageSquareText,
	Stethoscope,
	Users,
	XCircle,
} from 'lucide-react'

// API & hooks
import { useAdminStats } from '@hooks/useAdminStats.js'

// Constants, config & utils
import {
	APPOINTMENT_STATUS,
	APPOINTMENT_STATUS_LABELS,
} from '@constants/appointments.js'
import { ROUTES } from '@constants/routes.js'

// Components
import QueryErrorState from '@shared/QueryErrorState.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const QUICK_LINKS = [
	{
		to: ROUTES.ADMIN.APPOINTMENTS,
		title: 'Усі записи',
		description: 'Фільтрація, статуси та ручне бронювання',
		icon: CalendarCheck,
	},
	{
		to: ROUTES.ADMIN.CATALOG,
		title: 'Каталог і довідники',
		description: 'Послуги, категорії, теги та види тварин',
		icon: ClipboardList,
	},
	{
		to: ROUTES.ADMIN.REVIEWS,
		title: 'Відгуки',
		description: 'Модерація відгуків та рейтингів лікарів',
		icon: MessageSquareText,
	},
	{
		to: ROUTES.ADMIN.VETS,
		title: 'Ветеринари',
		description: 'Профілі лікарів, фото, послуги й теги',
		icon: Stethoscope,
	},
	{
		to: ROUTES.ADMIN.SCHEDULES,
		title: 'Графіки роботи',
		description: 'Індивідуальні та пакетні зміни',
		icon: CalendarClock,
	},
	{
		to: ROUTES.ADMIN.USERS,
		title: 'Користувачі',
		description: 'Облікові записи та ролі клієнтів',
		icon: Users,
	},
]

const STATUS_BAR_COLORS = {
	[APPOINTMENT_STATUS.PENDING]: 'var(--brand-accent)',
	[APPOINTMENT_STATUS.CONFIRMED]: 'var(--brand-primary)',
	[APPOINTMENT_STATUS.COMPLETED]: 'var(--status-completed-text)',
	[APPOINTMENT_STATUS.CANCELLED]: 'var(--brand-danger)',
}

function DistributionBar({ label, count, total, color }) {
	const percent = total > 0 ? Math.round((count / total) * 100) : 0

	return (
		<div className="space-y-1.5">
			<div className="flex items-center justify-between gap-2 text-sm">
				<span className="truncate font-medium text-ink">{label}</span>
				<span className="shrink-0 text-ink-muted tabular-nums">
					{count} ({percent}%)
				</span>
			</div>
			<div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
				<div
					className="h-full rounded-full transition-all duration-300"
					style={{
						width: `${Math.max(percent, count > 0 ? 4 : 0)}%`,
						backgroundColor: color || 'var(--brand-primary)',
					}}
				/>
			</div>
		</div>
	)
}

function AdminDashboardPage() {
	const {
		data: statsResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useAdminStats()

	const stats = statsResponse?.data?.stats
	const appointmentsTotal = stats?.appointmentsTotal ?? 0
	const vetsTotal = stats?.vetsTotal ?? 0
	const usersTotal = stats?.usersTotal ?? 0
	const statusStats = stats?.statusCounts ?? {
		[APPOINTMENT_STATUS.PENDING]: 0,
		[APPOINTMENT_STATUS.CONFIRMED]: 0,
		[APPOINTMENT_STATUS.COMPLETED]: 0,
		[APPOINTMENT_STATUS.CANCELLED]: 0,
	}

	const completedPct =
		appointmentsTotal > 0
			? Math.round(
					((statusStats[APPOINTMENT_STATUS.COMPLETED] ?? 0) /
						appointmentsTotal) *
						100
				)
			: 0
	const cancelledPct =
		appointmentsTotal > 0
			? Math.round(
					((statusStats[APPOINTMENT_STATUS.CANCELLED] ?? 0) /
						appointmentsTotal) *
						100
				)
			: 0

	const categoryDistribution = useMemo(() => {
		const list = stats?.servicesByCategory ?? []
		return [...list].sort((a, b) => b.count - a.count)
	}, [stats])

	const totalServicesCount = useMemo(
		() => categoryDistribution.reduce((sum, item) => sum + item.count, 0),
		[categoryDistribution]
	)

	const speciesDistribution = useMemo(() => {
		const list = stats?.petsBySpecies ?? []
		return list
			.filter((item) => item.count > 0)
			.sort((a, b) => b.count - a.count)
	}, [stats])

	const totalPetsCount = useMemo(
		() => speciesDistribution.reduce((sum, item) => sum + item.count, 0),
		[speciesDistribution]
	)

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			{/* Header */}
			<div className="space-y-1.5">
				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Панель адміністратора
				</h1>
				<p className="text-sm text-ink-muted">
					Ключові показники роботи клініки VetCare та швидкий перехід до розділів керування.
				</p>
			</div>

			{isError ? (
				<QueryErrorState
					error={error}
					fallback="Не вдалося завантажити статистику клініки."
					onRetry={refetch}
				/>
			) : null}

			{/* KPI cards */}
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Усього записів</p>
					<p className="text-2xl font-bold text-ink tabular-nums">
						{isPending ? '…' : appointmentsTotal}
					</p>
				</Card>

				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="inline-flex items-center gap-1 text-xs font-medium text-ink-faint">
						<CheckCircle2
							aria-hidden="true"
							className="h-3.5 w-3.5 text-primary"
						/>
						Завершено
					</p>
					<p className="text-2xl font-bold text-primary tabular-nums">
						{isPending ? '…' : `${completedPct}%`}
					</p>
				</Card>

				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="inline-flex items-center gap-1 text-xs font-medium text-ink-faint">
						<XCircle
							aria-hidden="true"
							className="h-3.5 w-3.5 text-danger"
						/>
						Скасовано
					</p>
					<p className="text-2xl font-bold text-danger tabular-nums">
						{isPending ? '…' : `${cancelledPct}%`}
					</p>
				</Card>

				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Ветеринарів</p>
					<p className="text-2xl font-bold text-ink tabular-nums">
						{isPending ? '…' : vetsTotal}
					</p>
				</Card>

				<Card
					padding="md"
					className="space-y-1"
				>
					<p className="text-xs font-medium text-ink-faint">Користувачів</p>
					<p className="text-2xl font-bold text-ink tabular-nums">
						{isPending ? '…' : usersTotal}
					</p>
				</Card>
			</div>

			{/* Distribution blocks */}
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<Card
					padding="md"
					className="space-y-4"
				>
					<div>
						<h2 className="text-base font-bold text-ink">Статуси записів</h2>
						<p className="text-xs text-ink-faint tabular-nums">
							Усього в системі: {appointmentsTotal}
						</p>
					</div>

					{appointmentsTotal === 0 && !isPending ? (
						<EmptyState
							title="Даних ще немає"
							description="Записи зʼявляться після перших бронювань."
						/>
					) : (
						<div className="space-y-3">
							{Object.values(APPOINTMENT_STATUS).map((status) => (
								<DistributionBar
									key={status}
									label={APPOINTMENT_STATUS_LABELS[status]}
									count={statusStats[status] ?? 0}
									total={appointmentsTotal}
									color={STATUS_BAR_COLORS[status]}
								/>
							))}
						</div>
					)}
				</Card>

				<Card
					padding="md"
					className="space-y-4"
				>
					<div>
						<h2 className="text-base font-bold text-ink">
							Послуги за категоріями
						</h2>
						<p className="text-xs text-ink-faint tabular-nums">
							Усього послуг: {totalServicesCount}
						</p>
					</div>

					{categoryDistribution.length === 0 ? (
						<EmptyState
							title="Категорій немає"
							description="Додайте категорії в розділі «Каталог»."
						/>
					) : (
						<div className="space-y-3">
							{categoryDistribution.slice(0, 6).map((cat) => (
								<DistributionBar
									key={cat.id}
									label={cat.name}
									count={cat.count}
									total={totalServicesCount}
									color={cat.color}
								/>
							))}
						</div>
					)}
				</Card>

				<Card
					padding="md"
					className="space-y-4"
				>
					<div>
						<h2 className="text-base font-bold text-ink">
							Тварини за видами
						</h2>
						<p className="text-xs text-ink-faint tabular-nums">
							Усього тварин: {totalPetsCount}
						</p>
					</div>

					{speciesDistribution.length === 0 ? (
						<EmptyState
							title="Тварин ще немає"
							description="Тут відобразиться розподіл за видами."
						/>
					) : (
						<div className="space-y-3">
							{speciesDistribution.slice(0, 6).map((sp) => (
								<DistributionBar
									key={sp.id}
									label={sp.name}
									count={sp.count}
									total={totalPetsCount}
								/>
							))}
						</div>
					)}
				</Card>
			</div>

			{/* Quick links */}
			<section className="space-y-3">
				<h2 className="text-lg font-bold text-ink">Розділи керування</h2>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{QUICK_LINKS.map((item) => {
						const Icon = item.icon
						return (
							<Link
								key={item.to}
								to={item.to}
								className="group rounded-2xl border border-border-subtle bg-surface p-4 transition hover:border-border-strong hover:bg-subtle/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
							>
								<div className="flex items-start justify-between gap-3">
									<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
										<Icon
											aria-hidden="true"
											className="h-5 w-5"
										/>
									</span>
									<ArrowRight
										aria-hidden="true"
										className="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
									/>
								</div>
								<h3 className="mt-3 text-base font-bold text-ink group-hover:text-primary">
									{item.title}
								</h3>
								<p className="mt-1 text-xs text-ink-muted">
									{item.description}
								</p>
							</Link>
						)
					})}
				</div>
			</section>
		</div>
	)
}

export default AdminDashboardPage
