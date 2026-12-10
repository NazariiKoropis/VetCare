// External libraries
import { Link } from 'react-router-dom'

// Constants, config & utils
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'

function Logo({
	to = ROUTES.HOME,
	compact = false,
	label = 'VetCare — На головну',
	className,
}) {
	return (
		<Link
			to={to}
			className={cn(
				'inline-flex items-center gap-3 rounded-lg select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
				className
			)}
			aria-label={label}
		>
			<svg
				viewBox="0 0 64 64"
				className="h-9 w-9 shrink-0"
				fill="none"
				aria-hidden="true"
			>
				<rect
					width="64"
					height="64"
					rx="16"
					className="fill-[#1E3F35]"
				/>
				<path
					d="M28 14C28 12.8954 28.8954 12 30 12H34C35.1046 12 36 12.8954 36 14V28H50C51.1046 28 52 28.8954 52 30V34C52 35.1046 51.1046 36 50 36H36V50C36 51.1046 35.1046 52 34 52H30C28.8954 52 28 51.1046 28 50V36H14C12.8954 36 12 35.1046 12 34V30C12 28.8954 12.8954 28 14 28H28V14Z"
					className="fill-[#2C594B]"
				/>
				<path
					d="M32 31.5C28.2 31.5 25 34.4 25 38.3C25 41 27 42.8 29.4 42.8C30.7 42.8 31.5 42.1 32 42.1C32.5 42.1 33.3 42.8 34.6 42.8C37 42.8 39 41 39 38.3C39 34.4 35.8 31.5 32 31.5Z"
					className="fill-[#FBF9F5]"
				/>
				<ellipse
					cx="22.8"
					cy="29.2"
					rx="2.5"
					ry="3.5"
					transform="rotate(-22 22.8 29.2)"
					className="fill-[#FBF9F5]"
				/>
				<ellipse
					cx="28.5"
					cy="24.5"
					rx="2.5"
					ry="3.7"
					transform="rotate(-8 28.5 24.5)"
					className="fill-[#FBF9F5]"
				/>
				<ellipse
					cx="35.5"
					cy="24.5"
					rx="2.5"
					ry="3.7"
					transform="rotate(8 35.5 24.5)"
					className="fill-[#FBF9F5]"
				/>
				<ellipse
					cx="41.2"
					cy="29.2"
					rx="2.5"
					ry="3.5"
					transform="rotate(22 41.2 29.2)"
					className="fill-[#C87D55]"
				/>
			</svg>

			{!compact && (
				<span className="inline-flex items-baseline text-xl font-bold tracking-tight text-ink">
					Vet
					<span className="text-primary">Care</span>
					<span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-accent" />
				</span>
			)}
		</Link>
	)
}

export default Logo
