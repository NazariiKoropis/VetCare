// External libraries
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw, UserX } from 'lucide-react'

// API & hooks
import { useVetReviews } from '@hooks/useReviews.js'
import { useVet } from '@hooks/useVets.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'
import { useBookingStore } from '@store/booking.store.js'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import VetDetailSkeleton from '@pages/public/vets/sections/VetDetailSkeleton.jsx'
import VetProfileHeader from '@pages/public/vets/sections/VetProfileHeader.jsx'
import VetReviewsSection from '@pages/public/vets/sections/VetReviewsSection.jsx'
import VetSchedulesSidebar from '@pages/public/vets/sections/VetSchedulesSidebar.jsx'
import VetServicesSection from '@pages/public/vets/sections/VetServicesSection.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import EmptyState from '@ui/EmptyState.jsx'

const REVIEWS_PER_PAGE = 5

const getVetFullName = (vet) => {
	const fullName = [vet?.user?.firstName, vet?.user?.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()

	return fullName || 'Ветеринар'
}

const getVetInitials = (vet) => {
	const first = vet?.user?.firstName?.trim()?.charAt(0) || ''
	const last = vet?.user?.lastName?.trim()?.charAt(0) || ''
	const initials = `${first}${last}`.toUpperCase()

	return initials || 'ВЛ'
}

function VetDetailPage() {
	const { id } = useParams()
	const userRole = useAuthStore((state) => state.user?.role)
	const isStaffUser = userRole === ROLES.VET || userRole === ROLES.ADMIN

	const [reviewsPage, setReviewsPage] = useState(1)

	const {
		data: vetResponse,
		isPending: isVetPending,
		isError: isVetError,
		error: vetError,
		refetch: refetchVet,
	} = useVet(id)

	const vet = vetResponse?.data?.vet
	const resolvedVetId = vet?.userId || vet?.id || id

	const {
		data: reviewsResponse,
		isPending: isReviewsPending,
		isError: isReviewsError,
		error: reviewsError,
		isPlaceholderData: isReviewsPlaceholderData,
		refetch: refetchReviews,
	} = useVetReviews(
		resolvedVetId,
		{
			page: reviewsPage,
			limit: REVIEWS_PER_PAGE,
			sortBy: 'createdAt',
			sortOrder: 'desc',
		},
		{
			enabled: Boolean(vet?.userId),
		}
	)

	const vetErrorStatus = vetError?.response?.status
	const isNotFound =
		vetErrorStatus === 404 ||
		vetErrorStatus === 400 ||
		(!isVetPending && !isVetError && !vet)

	if (isVetPending) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
					<VetDetailSkeleton />
				</div>
			</section>
		)
	}

	if (isNotFound) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
					<EmptyState
						icon={UserX}
						title="Профіль лікаря не знайдено"
						description="Можливо, спеціаліста видалено або посилання містить некоректний ідентифікатор."
						action={
							<div className="flex flex-wrap justify-center gap-3">
								<Button
									type="link"
									to={ROUTES.VETS}
									leftIcon={<ArrowLeft className="h-4 w-4" />}
								>
									До списку лікарів
								</Button>
								<Button
									type="link"
									to={ROUTES.HOME}
									variant="outline"
								>
									На головну
								</Button>
							</div>
						}
					/>
				</div>
			</section>
		)
	}

	if (isVetError) {
		return (
			<section className="bg-page">
				<div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
					<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
						<p className="text-sm text-ink-muted">
							{getErrorMessage(
								vetError,
								'Не вдалося завантажити профіль ветеринара.'
							)}
						</p>
						<Button
							variant="outline"
							size="sm"
							leftIcon={<RefreshCw className="h-4 w-4" />}
							onClick={() => refetchVet()}
						>
							Спробувати ще раз
						</Button>
					</Card>
				</div>
			</section>
		)
	}

	const fullName = getVetFullName(vet)
	const initials = getVetInitials(vet)
	const services = Array.isArray(vet.services) ? vet.services : []
	const schedules = Array.isArray(vet.schedules) ? vet.schedules : []

	const reviews = reviewsResponse?.data?.reviews ?? []
	const reviewsPagination = reviewsResponse?.data?.pagination ?? {
		page: 1,
		total: 0,
		totalPages: 1,
	}

	const handlePrefillBooking = ({ service = null, date = '' } = {}) => {
		useBookingStore.getState().prefillBooking({ vet, service, date })
	}

	const buildBookingUrl = ({ serviceId = '', date = '' } = {}) => {
		const params = new URLSearchParams()
		if (resolvedVetId) params.set('vetId', resolvedVetId)
		if (serviceId) params.set('serviceId', serviceId)
		if (date) params.set('date', date)
		const query = params.toString()
		return query ? `${ROUTES.CLIENT.BOOKING}?${query}` : ROUTES.CLIENT.BOOKING
	}

	return (
		<section className="bg-page">
			<div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
				<div>
					<Button
						type="link"
						to={ROUTES.VETS}
						variant="ghost"
						size="sm"
						leftIcon={<ArrowLeft className="h-4 w-4" />}
					>
						Усі лікарі
					</Button>
				</div>

				<VetProfileHeader
					vet={vet}
					fullName={fullName}
					initials={initials}
					reviewsTotal={reviewsPagination.total}
					showReviewsCount={!isReviewsPending && !isReviewsError}
					isStaffUser={isStaffUser}
					bookingUrl={buildBookingUrl()}
					onBook={() => handlePrefillBooking()}
				/>

				<div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
					<div className="space-y-8 lg:col-span-8">
						<VetServicesSection
							services={services}
							isStaffUser={isStaffUser}
							buildBookingUrl={buildBookingUrl}
							onBookService={(service) => handlePrefillBooking({ service })}
						/>

						<VetReviewsSection
							reviews={reviews}
							pagination={reviewsPagination}
							isPending={isReviewsPending}
							isError={isReviewsError}
							error={reviewsError}
							isPlaceholderData={isReviewsPlaceholderData}
							onRefetch={() => refetchReviews()}
							onPageChange={setReviewsPage}
						/>
					</div>

					<VetSchedulesSidebar
						schedules={schedules}
						isStaffUser={isStaffUser}
						buildBookingUrl={buildBookingUrl}
						onBookDate={(date) => handlePrefillBooking({ date })}
					/>
				</div>
			</div>
		</section>
	)
}

export default VetDetailPage
