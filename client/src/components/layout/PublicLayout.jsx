import { Outlet } from 'react-router-dom'

import { cn } from '@utils/cn.js'

function PublicLayout({ className, children }) {
	return (
		<div className="flex min-h-screen flex-col bg-page text-ink">
			<main className={cn('flex-1', className)}>
				{children ?? <Outlet />}
			</main>
		</div>
	)
}

export default PublicLayout
