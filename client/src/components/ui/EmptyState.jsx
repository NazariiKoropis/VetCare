// External libraries
import { isValidElement } from 'react'
import { Inbox } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

// Components
import Button from '@ui/Button.jsx'

function EmptyState({
	icon: Icon = Inbox,
	title = 'Дані відсутні',
	description,
	actionLabel,
	onAction,
	action,
	className,
}) {
	const renderedIcon = isValidElement(Icon) ? (
		Icon
	) : Icon ? (
		<Icon
			aria-hidden="true"
			className="h-6 w-6"
		/>
	) : null

	return (
		<div
			className={cn(
				'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center',
				className
			)}
		>
			{renderedIcon ? (
				<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-subtle text-ink-muted">
					{renderedIcon}
				</div>
			) : null}

			{title ? (
				<h3 className="text-base font-semibold tracking-tight text-ink">
					{title}
				</h3>
			) : null}

			{description ? (
				<p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
			) : null}

			{action ? (
				<div className="mt-5">{action}</div>
			) : actionLabel && typeof onAction === 'function' ? (
				<div className="mt-5">
					<Button onClick={onAction}>{actionLabel}</Button>
				</div>
			) : null}
		</div>
	)
}

export default EmptyState
