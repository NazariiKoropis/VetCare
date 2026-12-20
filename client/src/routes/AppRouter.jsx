// External libraries
import { BrowserRouter, Route, Routes } from 'react-router-dom'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

// Components
import DashboardLayout from '@layout/DashboardLayout.jsx'
import PublicLayout from '@layout/PublicLayout.jsx'
import AdminAppointmentsPage from '@pages/admin/appointments/AdminAppointmentsPage.jsx'
import AdminCatalogPage from '@pages/admin/catalog/AdminCatalogPage.jsx'
import AdminDashboardPage from '@pages/admin/dashboard/AdminDashboardPage.jsx'
import AdminReviewsPage from '@pages/admin/reviews/AdminReviewsPage.jsx'
import AdminSchedulesPage from '@pages/admin/schedules/AdminSchedulesPage.jsx'
import AdminUsersPage from '@pages/admin/users/AdminUsersPage.jsx'
import AdminVetsPage from '@pages/admin/vets/AdminVetsPage.jsx'
import LoginPage from '@pages/auth/LoginPage.jsx'
import RegisterPage from '@pages/auth/RegisterPage.jsx'
import SecuritySettingsPage from '@pages/auth/SecuritySettingsPage.jsx'
import MyAppointmentsPage from '@pages/client/appointments/MyAppointmentsPage.jsx'
import BookingPage from '@pages/client/booking/BookingPage.jsx'
import ClientDashboardPage from '@pages/client/dashboard/ClientDashboardPage.jsx'
import MedicalRecordDetailPage from '@pages/client/medical-records/MedicalRecordDetailPage.jsx'
import MedicalRecordsPage from '@pages/client/medical-records/MedicalRecordsPage.jsx'
import MyPetsPage from '@pages/client/pets/MyPetsPage.jsx'
import PetDetailPage from '@pages/client/pets/PetDetailPage.jsx'
import AboutUs from '@pages/public/about/AboutUs.jsx'
import Home from '@pages/public/home/Home.jsx'
import NotFoundPage from '@pages/public/NotFoundPage.jsx'
import ServicesPage from '@pages/public/services/ServicesPage.jsx'
import VetDetailPage from '@pages/public/vets/VetDetailPage.jsx'
import VetsPage from '@pages/public/vets/VetsPage.jsx'
import VetAppointmentDetailPage from '@pages/vet/appointments/VetAppointmentDetailPage.jsx'
import VetAppointmentsPage from '@pages/vet/appointments/VetAppointmentsPage.jsx'
import VetDashboardPage from '@pages/vet/dashboard/VetDashboardPage.jsx'
import VetPatientDetailPage from '@pages/vet/patients/VetPatientDetailPage.jsx'
import VetPatientsPage from '@pages/vet/patients/VetPatientsPage.jsx'
import VetSchedulePage from '@pages/vet/schedule/VetSchedulePage.jsx'
import ProtectedRoute from '@routes/ProtectedRoute.jsx'
import PublicOnlyRoute from '@routes/PublicOnlyRoute.jsx'

function AppRouter() {
	return (
		<BrowserRouter>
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
		</BrowserRouter>
	)
}

export default AppRouter
