// External libraries
import { useEffect, useId, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowLeft, Loader2, LogOut, Shield, X } from 'lucide-react'

// Constants, config & utils
import { getSidebarNavigationByRole } from '@constants/navigation.js'
import { ROLE_LABELS } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { registerOverlay } from '@utils/overlay-stack.js'

// Components
import Logo from '@shared/Logo.jsx'

function SidebarNavList({
	items,
	roleLabel,
	onNavigate,
	onLogout,
	isLoggingOut = false,
}) {
	return (
		<div className="flex flex-1 flex-col gap-5">
			{roleLabel ? (
				<div className="px-3">
					<p className="text-[11px] font-semibold tracking-wider text-ink-faint uppercase">
						{roleLabel}
					</p>
				</div>
			) : null}

			<nav aria-label="Навігація кабінету">
				<ul className="flex flex-col gap-1">
					{items.map((item) => {
						const Icon = item.icon

						return (
							<li key={item.to}>
								<NavLink
									to={item.to}
									end={Boolean(item.end)}
									onClick={onNavigate}
									className={({ isActive }) =>
										cn(
											'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
											isActive
												? 'bg-primary-soft font-semibold text-primary'
												: 'font-medium text-ink-muted hover:bg-subtle hover:text-ink'
										)
									}
								>
									{Icon ? (
										<Icon
											aria-hidden="true"
											className="h-4 w-4 shrink-0"
										/>
									) : null}
									<span className="truncate">{item.label}</span>
								</NavLink>
							</li>
						)
					})}
				</ul>
			</nav>

			<div className="mt-auto flex flex-col gap-1 border-t border-border-subtle pt-4">
				<NavLink
					to={ROUTES.SECURITY}
					onClick={onNavigate}
					className={({ isActive }) =>
						cn(
							'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35',
							isActive
								? 'bg-primary-soft font-semibold text-primary'
								: 'font-medium text-ink-muted hover:bg-subtle hover:text-ink'
						)
					}
				>
					<Shield
						aria-hidden="true"
						className="h-4 w-4 shrink-0"
					/>
					<span className="truncate">Безпека</span>
				</NavLink>

				<Link
					to={ROUTES.HOME}
					onClick={onNavigate}
					className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-subtle hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
				>
					<ArrowLeft
						aria-hidden="true"
						className="h-4 w-4 shrink-0"
					/>
					<span className="truncate">На головну</span>
				</Link>

				{onLogout ? (
					<button
						type="button"
						onClick={onLogout}
						disabled={isLoggingOut}
						className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-danger-soft hover:text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-danger/35 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{isLoggingOut ? (
							<Loader2
								aria-hidden="true"
								className="h-4 w-4 shrink-0 animate-spin"
							/>
						) : (
							<LogOut
								aria-hidden="true"
								className="h-4 w-4 shrink-0"
							/>
						)}
						<span className="truncate">Вийти</span>
					</button>
				) : null}
			</div>
		</div>
	)
}

function Sidebar({
	role,
	isOpen = false,
	onClose,
	onLogout,
	isLoggingOut = false,
	className,
}) {
	const { pathname } = useLocation()
	const prevPathnameRef = useRef(pathname)
	const drawerOverlayId = useId()
	const onEscapeRef = useRef(null)

	const items = getSidebarNavigationByRole(role)
	const roleLabel = ROLE_LABELS[role] || ''

	useEffect(() => {
		onEscapeRef.current = () => {
			if (typeof onClose === 'function') {
				onClose()
			}
		}
	}, [onClose])

	useEffect(() => {
		if (prevPathnameRef.current !== pathname) {
			prevPathnameRef.current = pathname

			if (isOpen && typeof onClose === 'function') {
				onClose()
			}
		}
	}, [isOpen, onClose, pathname])

	useEffect(() => {
		if (!isOpen) return undefined

		return registerOverlay({
			id: drawerOverlayId,
			onEscape: () => onEscapeRef.current?.(),
		})
	}, [drawerOverlayId, isOpen])

	if (items.length === 0) {
		return null
	}

	return (
		<>
			{/* Desktop sticky sidebar */}
			<aside
				className={cn(
					'hidden w-64 shrink-0 border-r border-border-subtle bg-surface lg:block print:hidden',
					className
				)}
			>
				<div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col overflow-y-auto px-3 py-5">
					<SidebarNavList
						items={items}
						roleLabel={roleLabel}
						onLogout={onLogout}
						isLoggingOut={isLoggingOut}
					/>
				</div>
			</aside>

			{/* Mobile drawer */}
			{isOpen ? (
				<div className="lg:hidden print:hidden">
					<div
						aria-hidden="true"
						onClick={onClose}
						className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
					/>

					<aside
						role="dialog"
						aria-modal="true"
						aria-label="Меню кабінету"
						className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border-subtle bg-surface shadow-xl"
					>
						<div className="flex h-16 items-center justify-between gap-3 border-b border-border-subtle px-4">
							<Logo
								to={ROUTES.HOME}
								label="VetCare — На головну"
							/>

							<button
								type="button"
								onClick={onClose}
								aria-label="Закрити меню кабінету"
								className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-page text-ink transition-colors duration-150 hover:bg-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
							>
								<X
									aria-hidden="true"
									className="h-4 w-4"
								/>
							</button>
						</div>

						<div className="flex flex-1 flex-col overflow-y-auto px-3 py-5">
							<SidebarNavList
								items={items}
								roleLabel={roleLabel}
								onNavigate={onClose}
								onLogout={onLogout}
								isLoggingOut={isLoggingOut}
							/>
						</div>
					</aside>
				</div>
			) : null}
		</>
	)
}

export default Sidebar
