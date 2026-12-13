// External libraries
import { BrowserRouter, Route, Routes } from 'react-router-dom'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

// Components
import DashboardLayout from '@layout/DashboardLayout.jsx'
import PublicLayout from '@layout/PublicLayout.jsx'
import NotFoundPage from '@pages/public/NotFoundPage.jsx'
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
						element={
							<RoutePlaceholder
								title="VetCare"
								subtitle="Головна сторінка ветеринарної клініки"
							/>
						}
					/>
					<Route
						path={ROUTES.SERVICES}
						element={
							<RoutePlaceholder
								title="Послуги клініки"
								subtitle="Каталог ветеринарних послуг"
							/>
						}
					/>
					<Route
						path={ROUTES.VETS}
						element={
							<RoutePlaceholder
								title="Наші ветеринари"
								subtitle="Команда спеціалістів VetCare"
							/>
						}
					/>
					<Route
						path={ROUTES.VET_DETAIL}
						element={
							<RoutePlaceholder
								title="Профіль ветеринара"
								subtitle="Детальна інформація про лікаря та відгуки"
							/>
						}
					/>
					<Route
						path={ROUTES.ABOUT_US}
						element={
							<RoutePlaceholder
								title="Про нас"
								subtitle="Детальна інформацію про клініку"
							/>
						}
					/>

					{/* Guest-only auth routes */}
					<Route element={<PublicOnlyRoute />}>
						<Route
							path={ROUTES.LOGIN}
							element={
								<RoutePlaceholder
									title="Вхід у систему"
									subtitle="Авторизація користувача"
								/>
							}
						/>
						<Route
							path={ROUTES.REGISTER}
							element={
								<RoutePlaceholder
									title="Реєстрація"
									subtitle="Створення облікового запису клієнта"
								/>
							}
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
							element={
								<RoutePlaceholder
									title="Кабінет клієнта"
									subtitle="Огляд записів та улюбленців"
								/>
							}
						/>
						<Route
							path={ROUTES.CLIENT.PETS}
							element={
								<RoutePlaceholder
									title="Мої улюбленці"
									subtitle="Керування профілями тварин"
								/>
							}
						/>
						<Route
							path={ROUTES.CLIENT.BOOKING}
							element={
								<RoutePlaceholder
									title="Запис на прийом"
									subtitle="Покрокове бронювання візиту до ветеринара"
								/>
							}
						/>
						<Route
							path={ROUTES.CLIENT.APPOINTMENTS}
							element={
								<RoutePlaceholder
									title="Мої записи"
									subtitle="Історія та заплановані візити"
								/>
							}
						/>
						<Route
							path={ROUTES.CLIENT.MEDICAL_CARDS}
							element={
								<RoutePlaceholder
									title="Медичні картки"
									subtitle="Історія лікування та вкладення"
								/>
							}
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
							element={
								<RoutePlaceholder
									title="Кабінет ветеринара"
									subtitle="Робоча панель лікаря"
								/>
							}
						/>
						<Route
							path={ROUTES.VET.SCHEDULE}
							element={
								<RoutePlaceholder
									title="Мій розклад"
									subtitle="Зміни та записи на день"
								/>
							}
						/>
						<Route
							path={ROUTES.VET.APPOINTMENT}
							element={
								<RoutePlaceholder
									title="Прийом пацієнта"
									subtitle="Деталі візиту та медичний висновок"
								/>
							}
						/>
						<Route
							path={ROUTES.VET.PATIENTS}
							element={
								<RoutePlaceholder
									title="Пацієнти"
									subtitle="Медичні історії пацієнтів"
								/>
							}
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
