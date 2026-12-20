// External libraries
import { useState } from 'react'
import toast from 'react-hot-toast'

// API & hooks
import {
	useAppointments,
	useUpdateAppointmentStatus,
} from '@hooks/useAppointments.js'
import { useMedicalRecords } from '@hooks/useMedicalRecords.js'
import { useMyPets } from '@hooks/usePets.js'
import { useMyReviews } from '@hooks/useReviews.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { APPOINTMENT_STATUS } from '@constants/appointments.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import EditProfileModal from '@components/client/EditProfileModal.jsx'
import PetFormModal from '@components/pets/PetFormModal.jsx'
import ReviewFormModal from '@components/reviews/ReviewFormModal.jsx'
import ClientProfileCard from '@pages/client/dashboard/sections/ClientProfileCard.jsx'
import LatestAppointmentCard from '@pages/client/dashboard/sections/LatestAppointmentCard.jsx'
import RecentPetsSection from '@pages/client/dashboard/sections/RecentPetsSection.jsx'
import RecentReviewsSection from '@pages/client/dashboard/sections/RecentReviewsSection.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'

function ClientDashboardPage() {
	const user = useAuthStore((state) => state.user)

	const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
	const [isAddPetModalOpen, setIsAddPetModalOpen] = useState(false)
	const [editingReview, setEditingReview] = useState(null)
	const [cancellingAppointment, setCancellingAppointment] = useState(null)

	const {
		data: pendingResponse,
		isPending: isPendingAppts,
		isError: isApptsError,
		error: apptsError,
		refetch: refetchAppts,
	} = useAppointments({
		page: 1,
		limit: 5,
		sortBy: 'date',
		sortOrder: 'asc',
	})

	const { data: confirmedCountResponse } = useAppointments({
		page: 1,
		limit: 1,
		status: APPOINTMENT_STATUS.CONFIRMED,
	})

	const { data: pendingCountResponse } = useAppointments({
		page: 1,
		limit: 1,
		status: APPOINTMENT_STATUS.PENDING,
	})

	const {
		data: petsResponse,
		isPending: isPetsPending,
		isError: isPetsError,
		error: petsError,
		refetch: refetchPets,
	} = useMyPets({
		page: 1,
		limit: 3,
		sortBy: 'name',
		sortOrder: 'asc',
	})

	const { data: recordsResponse } = useMedicalRecords({
		page: 1,
		limit: 1,
	})

	const {
		data: reviewsResponse,
		isPending: isReviewsPending,
		isError: isReviewsError,
		error: reviewsError,
		refetch: refetchReviews,
	} = useMyReviews({
		page: 1,
		limit: 4,
		sortBy: 'createdAt',
		sortOrder: 'desc',
	})

	const updateStatusMutation = useUpdateAppointmentStatus()

	const allFetchedAppointments = pendingResponse?.data?.appointments ?? []
	const latestAppointment =
		allFetchedAppointments.find(
			(appt) =>
				appt.status === APPOINTMENT_STATUS.CONFIRMED ||
				appt.status === APPOINTMENT_STATUS.PENDING
		) || null

	const pets = petsResponse?.data?.pets ?? []
	const reviews = reviewsResponse?.data?.reviews ?? []

	const stats = {
		activeAppointments:
			(pendingCountResponse?.data?.pagination?.total ?? 0) +
			(confirmedCountResponse?.data?.pagination?.total ?? 0),
		petsCount: petsResponse?.data?.pagination?.total ?? pets.length,
		medicalRecordsCount: recordsResponse?.data?.pagination?.total ?? 0,
	}

	const handleConfirmCancel = async () => {
		if (!cancellingAppointment?.id) return

		try {
			await updateStatusMutation.mutateAsync({
				id: cancellingAppointment.id,
				status: APPOINTMENT_STATUS.CANCELLED,
			})
			toast.success('Запис успішно скасовано')
			setCancellingAppointment(null)
		} catch (error) {
			toast.error(getErrorMessage(error, 'Не вдалося скасувати запис.'))
		}
	}

	return (
		<div className="mx-auto max-w-6xl space-y-8">
			<ClientProfileCard
				user={user}
				stats={stats}
				onEditProfile={() => setIsProfileModalOpen(true)}
			/>

			<LatestAppointmentCard
				appointment={latestAppointment}
				isPending={isPendingAppts}
				isError={isApptsError}
				error={apptsError}
				onRefetch={() => refetchAppts()}
				onCancel={setCancellingAppointment}
			/>

			<RecentPetsSection
				pets={pets}
				isPending={isPetsPending}
				isError={isPetsError}
				error={petsError}
				onRefetch={() => refetchPets()}
				onAddPet={() => setIsAddPetModalOpen(true)}
			/>

			<RecentReviewsSection
				reviews={reviews}
				isPending={isReviewsPending}
				isError={isReviewsError}
				error={reviewsError}
				onRefetch={() => refetchReviews()}
				onEditReview={setEditingReview}
			/>

			<EditProfileModal
				isOpen={isProfileModalOpen}
				onClose={() => setIsProfileModalOpen(false)}
				user={user}
			/>

			<PetFormModal
				isOpen={isAddPetModalOpen}
				onClose={() => setIsAddPetModalOpen(false)}
			/>

			<ReviewFormModal
				isOpen={Boolean(editingReview)}
				onClose={() => setEditingReview(null)}
				vetId={editingReview?.vetId}
				vetName={
					[editingReview?.vet?.user?.firstName, editingReview?.vet?.user?.lastName]
						.filter(Boolean)
						.join(' ') || 'ветеринара'
				}
				review={editingReview}
			/>

			<ConfirmModal
				isOpen={Boolean(cancellingAppointment)}
				onClose={() => setCancellingAppointment(null)}
				title="Скасувати запис?"
				description="Ви впевнені, що хочете скасувати цей візит до ветеринара?"
				confirmText="Скасувати запис"
				danger
				loading={updateStatusMutation.isPending}
				onConfirm={handleConfirmCancel}
			/>
		</div>
	)
}

export default ClientDashboardPage
