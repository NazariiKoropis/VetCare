// External libraries
import { BrowserRouter, Route, Routes } from 'react-router-dom'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

// Components
import DashboardLayout from '@layout/DashboardLayout.jsx'
import PublicLayout from '@layout/PublicLayout.jsx'
import LoginPage from '@pages/auth/LoginPage.jsx'
import RegisterPage from '@pages/auth/RegisterPage.jsx'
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

function RoutePlaceholder({ title, subtitle }) {
	return (
		<section className="mx-auto max-w-4xl px-4 py-12">
			<div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs sm:p-8">
				<h1 className="text-2xl font-semibold tracking-tight text-ink">
					{title}
				</h1>
				{subtitle ? (
					<p className="mt-2 text-sm text-ink-muted">{subtitle}</p>
				) : null}
			</div>
		</section>
	)
}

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
							element={
								<RoutePlaceholder
									title="Панель адміністратора"
									subtitle="Керування клінікою VetCare"
								/>
							}
						/>
						<Route
							path={ROUTES.ADMIN.APPOINTMENTS}
							element={
								<RoutePlaceholder
									title="Усі записи"
									subtitle="Модерація та керування прийомами"
								/>
							}
						/>
						<Route
							path={ROUTES.ADMIN.VETS}
							element={
								<RoutePlaceholder
									title="Ветеринари"
									subtitle="Керування профілями лікарів"
								/>
							}
						/>
						<Route
							path={ROUTES.ADMIN.SCHEDULES}
							element={
								<RoutePlaceholder
									title="Графіки роботи"
									subtitle="Налаштування змін ветеринарів"
								/>
							}
						/>
						<Route
							path={ROUTES.ADMIN.CATALOG}
							element={
								<RoutePlaceholder
									title="Каталог послуг і тегів"
									subtitle="Керування послугами та спеціалізаціями"
								/>
							}
						/>
						<Route
							path={ROUTES.ADMIN.USERS}
							element={
								<RoutePlaceholder
									title="Користувачі"
									subtitle="Список зареєстрованих користувачів"
								/>
							}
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
