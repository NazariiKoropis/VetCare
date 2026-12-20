// External libraries
import { Link } from 'react-router-dom'
import {
	CalendarPlus,
	FileHeart,
	Mail,
	PawPrint,
	Pencil,
	Phone,
	Stethoscope,
} from 'lucide-react'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

function ClientProfileCard({
	user,
	stats,
	onEditProfile,
}) {
	const fullName =
		[user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
		'Клієнт VetCare'
	const initials = (
		(user?.firstName?.charAt(0) || '') + (user?.lastName?.charAt(0) || '')
	).toUpperCase() || 'КЛ'

	const statItems = [
		{
			id: 'active-appointments',
			label: 'Активні записи',
			value: stats.activeAppointments,
			icon: Stethoscope,
			to: ROUTES.CLIENT.APPOINTMENTS,
		},
		{
			id: 'pets',
			label: 'Улюбленці',
			value: stats.petsCount,
			icon: PawPrint,
			to: ROUTES.CLIENT.PETS,
		},
		{
			id: 'medical-records',
			label: 'Медкартки',
			value: stats.medicalRecordsCount,
			icon: FileHeart,
			to: ROUTES.CLIENT.MEDICAL_CARDS,
		},
	]

	return (
		<Card
			padding="lg"
			className="space-y-6"
		>
			<div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
				<div className="flex items-start gap-4">
					<span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-primary-soft text-lg font-bold text-primary">
						{initials}
					</span>

					<div className="min-w-0 space-y-1.5">
						<h1 className="truncate text-2xl font-bold tracking-tight text-ink">
							{fullName}
						</h1>
						<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
							{user?.email ? (
								<span className="inline-flex items-center gap-1.5 truncate">
									<Mail
										aria-hidden="true"
										className="h-4 w-4 shrink-0 text-ink-faint"
									/>
									{user.email}
								</span>
							) : null}
							{user?.phone ? (
								<span className="inline-flex items-center gap-1.5 tabular-nums">
									<Phone
										aria-hidden="true"
										className="h-4 w-4 shrink-0 text-ink-faint"
									/>
									{user.phone}
								</span>
							) : (
								<span className="text-xs text-ink-faint">
									Телефон не вказано
								</span>
							)}
						</div>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<Button
						variant="outline"
						size="sm"
						leftIcon={<Pencil className="h-4 w-4" />}
						onClick={onEditProfile}
					>
						Редагувати профіль
					</Button>
					<Button
						type="link"
						to={ROUTES.CLIENT.BOOKING}
						size="sm"
						leftIcon={<CalendarPlus className="h-4 w-4" />}
					>
						Записатися
					</Button>
					<Button
						type="link"
						to={ROUTES.CLIENT.PETS}
						variant="secondary"
						size="sm"
						leftIcon={<PawPrint className="h-4 w-4" />}
						className="border-transparent bg-primary-soft font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
					>
						Додати улюбленця
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-5 sm:grid-cols-3">
				{statItems.map(({ id, label, value, icon: Icon, to }) => (
					<Link
						key={id}
						to={to}
						className="group flex items-center gap-3.5 rounded-xl border border-border-subtle bg-subtle/50 px-4 py-3 transition hover:border-border-strong hover:bg-subtle"
					>
						<span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary shadow-2xs">
							<Icon
								aria-hidden="true"
								className="h-5 w-5"
							/>
						</span>
						<div className="min-w-0">
							<p className="text-xl font-bold tracking-tight text-ink tabular-nums">
								{value}
							</p>
							<p className="truncate text-xs text-ink-muted">{label}</p>
						</div>
					</Link>
				))}
			</div>
		</Card>
	)
}

export default ClientProfileCard
