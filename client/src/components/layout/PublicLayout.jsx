// External libraries
import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { Outlet, useLocation } from 'react-router-dom'

// Constants, config & utils
import { FOOTER_VARIANTS, HEADER_VARIANTS } from '@constants/layout.js'
import { cn } from '@utils/cn.js'

// Components
import Footer from '@layout/Footer.jsx'
import Header from '@layout/Header.jsx'
import ErrorFallback from '@shared/ErrorFallback.jsx'
import FloatingBookingButton from '@shared/FloatingBookingButton.jsx'
import Spinner from '@ui/Spinner.jsx'

function PublicLayout({ className, children }) {
	const { pathname } = useLocation()

	return (
		<div className="flex min-h-screen flex-col bg-page text-ink">
			<Header variant={HEADER_VARIANTS.PUBLIC} />

			<main className={cn('flex-1', className)}>
				<ErrorBoundary
					FallbackComponent={ErrorFallback}
					resetKeys={[pathname]}
				>
					<Suspense
						fallback={
							<div className="flex min-h-[50vh] items-center justify-center">
								<Spinner size="lg" />
							</div>
						}
					>
						{children ?? <Outlet />}
					</Suspense>
				</ErrorBoundary>
			</main>

			<Footer
				variant={FOOTER_VARIANTS.FULL}
				className="pb-20 md:pb-0"
			/>
			<FloatingBookingButton />
		</div>
	)
}

export default PublicLayout
