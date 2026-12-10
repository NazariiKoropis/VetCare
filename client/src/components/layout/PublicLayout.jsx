// External libraries
import { Outlet } from 'react-router-dom'

// Constants, config & utils
import { cn } from '@utils/cn.js'

// Components
import Header from '@layout/Header.jsx'
import Footer from '@layout/Footer.jsx'

function PublicLayout({ className, children }) {
	return (
		<div className="flex min-h-screen flex-col bg-page text-ink">
			<Header />
			<main className={cn('flex-1', className)}>{children ?? <Outlet />}</main>
			<Footer />
		</div>
	)
}

export default PublicLayout
