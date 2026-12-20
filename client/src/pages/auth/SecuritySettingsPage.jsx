// External libraries
import { Shield } from 'lucide-react'

// Components
import ActiveSessionsCard from '@pages/auth/sections/ActiveSessionsCard.jsx'
import ChangePasswordCard from '@pages/auth/sections/ChangePasswordCard.jsx'

function SecuritySettingsPage() {
	return (
		<div className="mx-auto max-w-4xl space-y-6">
			<div className="flex items-start gap-3">
				<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
					<Shield
						aria-hidden="true"
						className="h-5 w-5"
					/>
				</span>
				<div className="space-y-1">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Безпека акаунта
					</h1>
					<p className="text-sm text-ink-muted">
						Керуйте паролем та активними сесіями на всіх ваших пристроях.
					</p>
				</div>
			</div>

			<ChangePasswordCard />
			<ActiveSessionsCard />
		</div>
	)
}

export default SecuritySettingsPage