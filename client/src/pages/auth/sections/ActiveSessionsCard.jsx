// External libraries
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
	Clock,
	Laptop,
	LogOut,
	MonitorSmartphone,
	RefreshCw,
	Smartphone,
	Trash2,
} from 'lucide-react'

// API & hooks
import {
	useLogoutAll,
	useRevokeSession,
	useSessions,
} from '@hooks/useAuth.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDateTime } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const isMobileDevice = (device = '') =>
	/android|iphone|ipad|ipod|mobile/i.test(String(device))

const formatDeviceLabel = (device) => {
	const cleaned = typeof device === 'string' ? device.trim() : ''
	return cleaned || 'Невідомий пристрій'
}

function ActiveSessionsCard() {
	const navigate = useNavigate()
	const [revokingSession, setRevokingSession] = useState(null)
	const [isLogoutAllOpen, setIsLogoutAllOpen] = useState(false)

	const {
		data: sessionsResponse,
		isPending,
		isFetching,
		isError,
		error,
		refetch,
	} = useSessions()

	const revokeSessionMutation = useRevokeSession()
	const logoutAllMutation = useLogoutAll()

	const sessions = sessionsResponse?.data?.sessions ?? []
	const isBusy = revokeSessionMutation.isPending || logoutAllMutation.isPending

	const handleConfirmRevoke = async () => {
		if (!revokingSession?.id) return

		try {
			const response = await revokeSessionMutation.mutateAsync(
				revokingSession.id
			)
			const wasCurrent =
				Boolean(response?.data?.isCurrentSession) ||
				Boolean(revokingSession.isCurrent)

			setRevokingSession(null)

			if (wasCurrent) {
				useAuthStore.getState().clearSession()
				toast.success('Поточну сесію завершено')
				navigate(ROUTES.LOGIN, { replace: true })
				return
			}

			toast.success(response?.message || 'Сесію завершено')
		} catch (revokeError) {
			toast.error(
				getErrorMessage(revokeError, 'Не вдалося завершити сесію.')
			)
		}
	}

	const handleConfirmLogoutAll = async () => {
		try {
			await logoutAllMutation.mutateAsync()
			toast.success('Вийшли з усіх пристроїв')
		} catch {
			// Local session and cache are cleared in useLogoutAll onSettled
		} finally {
			setIsLogoutAllOpen(false)
			navigate(ROUTES.LOGIN, { replace: true })
		}
	}

	return (
		<Card
			padding="lg"
			className="space-y-5"
		>
			<div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-start sm:justify-between">
				<div className="flex items-start gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
						<MonitorSmartphone
							aria-hidden="true"
							className="h-5 w-5"
						/>
					</span>
					<div>
						<h2 className="text-lg font-bold tracking-tight text-ink">
							Активні сесії
						</h2>
						<p className="mt-0.5 text-sm text-ink-muted">
							Пристрої та браузери, з яких виконано вхід у ваш акаунт.
						</p>
					</div>
				</div>

				<div className="flex shrink-0 flex-wrap items-center gap-2">
					<Button
						variant="ghost"
						size="sm"
						loading={isFetching && !isPending}
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Оновити
					</Button>

					{sessions.length > 0 ? (
						<Button
							variant="outline"
							size="sm"
							disabled={isBusy}
							leftIcon={<LogOut className="h-4 w-4" />}
							onClick={() => setIsLogoutAllOpen(true)}
							className="border-danger/35 text-danger hover:bg-danger-soft"
						>
							Вийти з усіх
						</Button>
					) : null}
				</div>
			</div>

			{isPending ? (
				<div
					aria-busy="true"
					aria-label="Завантаження активних сесій"
					className="space-y-3"
				>
					{['sess-1', 'sess-2'].map((key) => (
						<div
							key={key}
							className="h-20 animate-pulse rounded-2xl bg-subtle/60"
						/>
					))}
				</div>
			) : isError ? (
				<div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-subtle/40 p-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити список сесій.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Повторити
					</Button>
				</div>
			) : sessions.length === 0 ? (
				<EmptyState
					icon={MonitorSmartphone}
					title="Активних сесій не знайдено"
					description="Оновіть список або виконайте повторний вхід, якщо це потрібно."
				/>
			) : (
				<ul className="space-y-3">
					{sessions.map((session) => {
						const DeviceIcon = isMobileDevice(session.device)
							? Smartphone
							: Laptop

						return (
							<li
								key={session.id}
								className={cn(
									'flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between',
									session.isCurrent
										? 'border-primary/40 bg-primary-soft/30'
										: 'border-border-subtle bg-subtle/35'
								)}
							>
								<div className="flex min-w-0 items-start gap-3">
									<span
										className={cn(
											'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
											session.isCurrent
												? 'border-primary/30 bg-surface text-primary'
												: 'border-border-subtle bg-surface text-ink-muted'
										)}
									>
										<DeviceIcon
											aria-hidden="true"
											className="h-5 w-5"
										/>
									</span>

									<div className="min-w-0 space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className="truncate text-sm font-semibold text-ink">
												{formatDeviceLabel(session.device)}
											</p>
											{session.isCurrent ? (
												<Badge
													variant="primary"
													size="sm"
												>
													Поточна
												</Badge>
											) : null}
										</div>

										<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted tabular-nums">
											<span className="inline-flex items-center gap-1">
												<Clock
													aria-hidden="true"
													className="h-3.5 w-3.5 text-ink-faint"
												/>
												Створено: {formatDateTime(session.createdAt)}
											</span>
											<span>
												Діє до: {formatDateTime(session.expiresAt)}
											</span>
										</div>
									</div>
								</div>

								<div className="flex shrink-0 justify-end">
									<Button
										variant="ghost"
										size="sm"
										disabled={isBusy}
										leftIcon={<Trash2 className="h-4 w-4" />}
										onClick={() => setRevokingSession(session)}
										className="text-danger hover:bg-danger-soft hover:text-danger"
									>
										{session.isCurrent ? 'Вийти' : 'Завершити'}
									</Button>
								</div>
							</li>
						)
					})}
				</ul>
			)}

			<ConfirmModal
				isOpen={Boolean(revokingSession)}
				onClose={() => setRevokingSession(null)}
				onConfirm={handleConfirmRevoke}
				title={
					revokingSession?.isCurrent
						? 'Завершити поточну сесію?'
						: 'Завершити обрану сесію?'
				}
				description={
					revokingSession?.isCurrent
						? 'Ви вийдете з акаунта на цьому пристрої і будете перенаправлені на сторінку входу.'
						: `Сесію на пристрої «${formatDeviceLabel(revokingSession?.device)}» буде негайно завершено.`
				}
				confirmText={revokingSession?.isCurrent ? 'Вийти' : 'Завершити сесію'}
				danger
				loading={revokeSessionMutation.isPending}
			/>

			<ConfirmModal
				isOpen={isLogoutAllOpen}
				onClose={() => setIsLogoutAllOpen(false)}
				onConfirm={handleConfirmLogoutAll}
				title="Вийти з усіх пристроїв?"
				description="Усі активні сесії, включно з поточною, буде завершено. Для продовження роботи знадобиться увійти знову."
				confirmText="Вийти з усіх"
				danger
				loading={logoutAllMutation.isPending}
			/>
		</Card>
	)
}

export default ActiveSessionsCard