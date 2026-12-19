const ROUTES = {
	HOME: '/',
	SERVICES: '/services',
	ABOUT_US: '/about-us',
	VETS: '/vets',
	VET_DETAIL: '/vets/:id',
	PLAYGROUND: '/playground',
	LOGIN: '/login',
	REGISTER: '/register',

	CLIENT: {
		ROOT: '/client',
		PETS: '/client/pets',
		BOOKING: '/client/book',
		APPOINTMENTS: '/client/appointments',
		MEDICAL_CARDS: '/client/medical-records',
	},

	VET: {
		ROOT: '/vet',
		SCHEDULE: '/vet/schedule',
		APPOINTMENT: '/vet/appointments/:id',
		PATIENTS: '/vet/patients',
	},

	ADMIN: {
		ROOT: '/admin',
		APPOINTMENTS: '/admin/appointments',
		VETS: '/admin/vets',
		SCHEDULES: '/admin/schedules',
		CATALOG: '/admin/catalog',
		USERS: '/admin/users',
	},
}

export { ROUTES }
