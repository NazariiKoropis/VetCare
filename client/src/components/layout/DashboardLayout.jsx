import { Outlet } from 'react-router-dom'

import { cn } from '@utils/cn.js'

function DashboardLayout({ className, children }) {
	return (
		<div className="flex min-h-screen bg-page text-ink">
			<div className="flex min-w-0 flex-1 flex-col">
				<main className={cn('flex-1 p-4 sm:p-6 lg:p-8', className)}>
					{children ?? <Outlet />}
				</main>
			</div>
		</div>
	)
}

export default DashboardLayout
