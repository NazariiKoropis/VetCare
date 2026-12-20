// External libraries
import {
	CalendarCheck,
	CalendarClock,
	CalendarPlus,
	ClipboardList,
	FileText,
	LayoutDashboard,
	MessageSquareText,
	PawPrint,
	Stethoscope,
	Users,
} from 'lucide-react'

// Constants, config & utils
import { ROLES } from '@constants/roles.js'
import { ROUTES } from '@constants/routes.js'

const SIDEBAR_NAVIGATION_BY_ROLE = {
	[ROLES.CLIENT]: [
		{
			to: ROUTES.CLIENT.ROOT,
			label: 'Огляд',
			icon: LayoutDashboard,
			end: true,
		},
		{
			to: ROUTES.CLIENT.PETS,
			label: 'Мої улюбленці',
			icon: PawPrint,
		},
		{
			to: ROUTES.CLIENT.BOOKING,
			label: 'Запис на прийом',
			icon: CalendarPlus,
		},
		{
			to: ROUTES.CLIENT.APPOINTMENTS,
			label: 'Мої записи',
			icon: CalendarCheck,
		},
		{
			to: ROUTES.CLIENT.MEDICAL_CARDS,
			label: 'Медичні картки',
			icon: FileText,
		},
	],

	[ROLES.VET]: [
		{
			to: ROUTES.VET.ROOT,
			label: 'Огляд',
			icon: LayoutDashboard,
			end: true,
		},
		{
			to: ROUTES.VET.SCHEDULE,
			label: 'Мій розклад',
			icon: CalendarClock,
		},
		{
			to: ROUTES.VET.APPOINTMENTS,
			label: 'Прийоми',
			icon: CalendarCheck,
		},
		{
			to: ROUTES.VET.PATIENTS,
			label: 'Пацієнти',
			icon: Stethoscope,
		},
	],

	[ROLES.ADMIN]: [
		{
			to: ROUTES.ADMIN.ROOT,
			label: 'Огляд',
			icon: LayoutDashboard,
			end: true,
		},
		{
			to: ROUTES.ADMIN.APPOINTMENTS,
			label: 'Усі записи',
			icon: CalendarCheck,
		},
		{
			to: ROUTES.ADMIN.VETS,
			label: 'Ветеринари',
			icon: Stethoscope,
		},
		{
			to: ROUTES.ADMIN.SCHEDULES,
			label: 'Графіки роботи',
			icon: CalendarClock,
		},
		{
			to: ROUTES.ADMIN.CATALOG,
			label: 'Каталог послуг',
			icon: ClipboardList,
		},
		{
			to: ROUTES.ADMIN.REVIEWS,
			label: 'Відгуки',
			icon: MessageSquareText,
		},
		{
			to: ROUTES.ADMIN.USERS,
			label: 'Користувачі',
			icon: Users,
		},
	],
}

const getSidebarNavigationByRole = (role) => {
	return SIDEBAR_NAVIGATION_BY_ROLE[role] || []
}

export { SIDEBAR_NAVIGATION_BY_ROLE, getSidebarNavigationByRole }
