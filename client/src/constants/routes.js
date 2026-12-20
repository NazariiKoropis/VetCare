const ROUTES = {
	HOME: '/',
	SERVICES: '/services',
	ABOUT_US: '/about-us',
	VETS: '/vets',
	VET_DETAIL: '/vets/:id',
	PLAYGROUND: '/playground',
	LOGIN: '/login',
	REGISTER: '/register',
	SECURITY: '/security',

	CLIENT: {
		ROOT: '/client',
		PETS: '/client/pets',
		PET_DETAIL: '/client/pets/:id',
		BOOKING: '/client/book',
		APPOINTMENTS: '/client/appointments',
		MEDICAL_CARDS: '/client/medical-records',
		MEDICAL_CARD_DETAIL: '/client/medical-records/:id',
	},

	VET: {
		ROOT: '/vet',
		SCHEDULE: '/vet/schedule',
		APPOINTMENTS: '/vet/appointments',
		APPOINTMENT: '/vet/appointments/:id',
		PATIENTS: '/vet/patients',
		PATIENT_DETAIL: '/vet/patients/:id',
	},

	ADMIN: {
		ROOT: '/admin',
		APPOINTMENTS: '/admin/appointments',
		VETS: '/admin/vets',
		SCHEDULES: '/admin/schedules',
		CATALOG: '/admin/catalog',
		REVIEWS: '/admin/reviews',
		USERS: '/admin/users',
	},
}

export { ROUTES }
