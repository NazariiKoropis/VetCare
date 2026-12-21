// External libraries
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

// Components
import DashboardLayout from '@layout/DashboardLayout.jsx'
import PublicLayout from '@layout/PublicLayout.jsx'
import Home from '@pages/public/home/Home.jsx'
import ProtectedRoute from '@routes/ProtectedRoute.jsx'
import PublicOnlyRoute from '@routes/PublicOnlyRoute.jsx'
import Spinner from '@ui/Spinner.jsx'

// Lazy-loaded public & auth pages
const ServicesPage = lazy(() => import('@pages/public/services/ServicesPage.jsx'))
const VetsPage = lazy(() => import('@pages/public/vets/VetsPage.jsx'))
const VetDetailPage = lazy(() => import('@pages/public/vets/VetDetailPage.jsx'))
const AboutUs = lazy(() => import('@pages/public/about/AboutUs.jsx'))
const NotFoundPage = lazy(() => import('@pages/public/NotFoundPage.jsx'))
const LoginPage = lazy(() => import('@pages/auth/LoginPage.jsx'))
const RegisterPage = lazy(() => import('@pages/auth/RegisterPage.jsx'))
const SecuritySettingsPage = lazy(
	() => import('@pages/auth/SecuritySettingsPage.jsx')
)

// Lazy-loaded CLIENT pages
const ClientDashboardPage = lazy(
	() => import('@pages/client/dashboard/ClientDashboardPage.jsx')
)
const MyPetsPage = lazy(() => import('@pages/client/pets/MyPetsPage.jsx'))
const PetDetailPage = lazy(() => import('@pages/client/pets/PetDetailPage.jsx'))
const BookingPage = lazy(() => import('@pages/client/booking/BookingPage.jsx'))
const MyAppointmentsPage = lazy(
	() => import('@pages/client/appointments/MyAppointmentsPage.jsx')
)
const MedicalRecordsPage = lazy(
	() => import('@pages/client/medical-records/MedicalRecordsPage.jsx')
)
const MedicalRecordDetailPage = lazy(
	() => import('@pages/client/medical-records/MedicalRecordDetailPage.jsx')
)

// Lazy-loaded VET pages
const VetDashboardPage = lazy(
	() => import('@pages/vet/dashboard/VetDashboardPage.jsx')
)
const VetSchedulePage = lazy(
	() => import('@pages/vet/schedule/VetSchedulePage.jsx')
)
const VetAppointmentsPage = lazy(
	() => import('@pages/vet/appointments/VetAppointmentsPage.jsx')
)
const VetAppointmentDetailPage = lazy(
	() => import('@pages/vet/appointments/VetAppointmentDetailPage.jsx')
)
const VetPatientsPage = lazy(
	() => import('@pages/vet/patients/VetPatientsPage.jsx')
)
const VetPatientDetailPage = lazy(
	() => import('@pages/vet/patients/VetPatientDetailPage.jsx')
)

// Lazy-loaded ADMIN pages
const AdminDashboardPage = lazy(
	() => import('@pages/admin/dashboard/AdminDashboardPage.jsx')
)
const AdminAppointmentsPage = lazy(
	() => import('@pages/admin/appointments/AdminAppointmentsPage.jsx')
)
const AdminVetsPage = lazy(
	() => import('@pages/admin/vets/AdminVetsPage.jsx')
)
const AdminSchedulesPage = lazy(
	() => import('@pages/admin/schedules/AdminSchedulesPage.jsx')
)
const AdminCatalogPage = lazy(
	() => import('@pages/admin/catalog/AdminCatalogPage.jsx')
)
const AdminReviewsPage = lazy(
	() => import('@pages/admin/reviews/AdminReviewsPage.jsx')
)
const AdminUsersPage = lazy(
	() => import('@pages/admin/users/AdminUsersPage.jsx')
)

function AppRouter() {
	return (
		<BrowserRouter>
			<Suspense fallback={<Spinner fullScreen size="lg" />}>
				<Routes>
					{/* Public routes */}
					<Route element={<PublicLayout />}>
						<Route
							path={ROUTES.HOME}
							element={<Home />}
						/>
						<Route
							path={ROUTES.SERVICES}
							element={<ServicesPage />}
						/>
						<Route
							path={ROUTES.VETS}
							element={<VetsPage />}
						/>
						<Route
							path={ROUTES.VET_DETAIL}
							element={<VetDetailPage />}
						/>
						<Route
							path={ROUTES.ABOUT_US}
							element={<AboutUs />}
						/>

						{/* Guest-only auth routes */}
						<Route element={<PublicOnlyRoute />}>
							<Route
								path={ROUTES.LOGIN}
								element={<LoginPage />}
							/>
							<Route
								path={ROUTES.REGISTER}
								element={<RegisterPage />}
							/>
						</Route>
					</Route>

					{/* Shared authenticated security route (CLIENT, VET, ADMIN) */}
					<Route
						element={
							<ProtectedRoute
								allowedRoles={[ROLES.CLIENT, ROLES.VET, ROLES.ADMIN]}
							/>
						}
					>
						<Route element={<DashboardLayout />}>
							<Route
								path={ROUTES.SECURITY}
								element={<SecuritySettingsPage />}
							/>
						</Route>
					</Route>

					{/* Protected CLIENT dashboard routes */}
					<Route element={<ProtectedRoute allowedRoles={[ROLES.CLIENT]} />}>
						<Route
							path={ROUTES.CLIENT.ROOT}
							element={<DashboardLayout />}
						>
							<Route
								index
								element={<ClientDashboardPage />}
							/>
							<Route
								path={ROUTES.CLIENT.PETS}
								element={<MyPetsPage />}
							/>
							<Route
								path={ROUTES.CLIENT.PET_DETAIL}
								element={<PetDetailPage />}
							/>
							<Route
								path={ROUTES.CLIENT.BOOKING}
								element={<BookingPage />}
							/>
							<Route
								path={ROUTES.CLIENT.APPOINTMENTS}
								element={<MyAppointmentsPage />}
							/>
							<Route
								path={ROUTES.CLIENT.MEDICAL_CARDS}
								element={<MedicalRecordsPage />}
							/>
							<Route
								path={ROUTES.CLIENT.MEDICAL_CARD_DETAIL}
								element={<MedicalRecordDetailPage />}
							/>
						</Route>
					</Route>

					{/* Protected VET dashboard routes */}
					<Route element={<ProtectedRoute allowedRoles={[ROLES.VET]} />}>
						<Route
							path={ROUTES.VET.ROOT}
							element={<DashboardLayout />}
						>
							<Route
								index
								element={<VetDashboardPage />}
							/>
							<Route
								path={ROUTES.VET.SCHEDULE}
								element={<VetSchedulePage />}
							/>
							<Route
								path={ROUTES.VET.APPOINTMENTS}
								element={<VetAppointmentsPage />}
							/>
							<Route
								path={ROUTES.VET.APPOINTMENT}
								element={<VetAppointmentDetailPage />}
							/>
							<Route
								path={ROUTES.VET.PATIENTS}
								element={<VetPatientsPage />}
							/>
							<Route
								path={ROUTES.VET.PATIENT_DETAIL}
								element={<VetPatientDetailPage />}
							/>
						</Route>
					</Route>

					{/* Protected ADMIN dashboard routes */}
					<Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
						<Route
							path={ROUTES.ADMIN.ROOT}
							element={<DashboardLayout />}
						>
							<Route
								index
								element={<AdminDashboardPage />}
							/>
							<Route
								path={ROUTES.ADMIN.APPOINTMENTS}
								element={<AdminAppointmentsPage />}
							/>
							<Route
								path={ROUTES.ADMIN.VETS}
								element={<AdminVetsPage />}
							/>
							<Route
								path={ROUTES.ADMIN.SCHEDULES}
								element={<AdminSchedulesPage />}
							/>
							<Route
								path={ROUTES.ADMIN.CATALOG}
								element={<AdminCatalogPage />}
							/>
							<Route
								path={ROUTES.ADMIN.REVIEWS}
								element={<AdminReviewsPage />}
							/>
							<Route
								path={ROUTES.ADMIN.USERS}
								element={<AdminUsersPage />}
							/>
						</Route>
					</Route>

					{/* 404 Not Found fallback */}
					<Route element={<PublicLayout />}>
						<Route
							path="*"
							element={<NotFoundPage />}
						/>
					</Route>
				</Routes>
			</Suspense>
		</BrowserRouter>
	)
}

export default AppRouter
