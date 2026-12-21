// API & hooks
import { cleanQueryParams } from '@api/query-params.js'

const queryKeys = {
	auth: {
		all: ['auth'],
		me: () => ['auth', 'me'],
		sessions: () => ['auth', 'sessions'],
	},

	users: {
		all: ['users'],
		lists: () => ['users', 'list'],
		list: (params = {}) => ['users', 'list', cleanQueryParams(params)],
		details: () => ['users', 'detail'],
		detail: (id) => ['users', 'detail', String(id)],
	},

	petSpecies: {
		all: ['pet-species'],
		lists: () => ['pet-species', 'list'],
		list: (params = {}) => ['pet-species', 'list', cleanQueryParams(params)],
	},

	pets: {
		all: ['pets'],
		myList: (params = {}) => ['pets', 'list', 'my', cleanQueryParams(params)],
		list: (params = {}) => ['pets', 'list', cleanQueryParams(params)],
		details: () => ['pets', 'detail'],
		detail: (id) => ['pets', 'detail', String(id)],
	},

	vets: {
		all: ['vets'],
		lists: () => ['vets', 'list'],
		list: (params = {}) => ['vets', 'list', cleanQueryParams(params)],
		details: () => ['vets', 'detail'],
		detail: (id) => ['vets', 'detail', String(id)],
	},

	tags: {
		all: ['tags'],
		lists: () => ['tags', 'list'],
		list: (params = {}) => ['tags', 'list', cleanQueryParams(params)],
		details: () => ['tags', 'detail'],
		detail: (id) => ['tags', 'detail', String(id)],
	},

	serviceCategories: {
		all: ['service-categories'],
		lists: () => ['service-categories', 'list'],
		list: (params = {}) => [
			'service-categories',
			'list',
			cleanQueryParams(params),
		],
	},

	services: {
		all: ['services'],
		lists: () => ['services', 'list'],
		list: (params = {}) => ['services', 'list', cleanQueryParams(params)],
		details: () => ['services', 'detail'],
		detail: (id) => ['services', 'detail', String(id)],
	},

	schedules: {
		all: ['schedules'],
		lists: () => ['schedules', 'list'],
		list: (params = {}) => ['schedules', 'list', cleanQueryParams(params)],
		byVet: (vetId, params = {}) => [
			'schedules',
			'list',
			String(vetId),
			cleanQueryParams(params),
		],
	},

	appointments: {
		all: ['appointments'],
		lists: () => ['appointments', 'list'],
		list: (params = {}) => ['appointments', 'list', cleanQueryParams(params)],
		details: () => ['appointments', 'detail'],
		detail: (id) => ['appointments', 'detail', String(id)],
		slots: () => ['appointments', 'slots'],
		availableSlots: (params = {}) => [
			'appointments',
			'slots',
			cleanQueryParams(params),
		],
	},

	medicalRecords: {
		all: ['medical-records'],
		lists: () => ['medical-records', 'list'],
		list: (params = {}) => [
			'medical-records',
			'list',
			cleanQueryParams(params),
		],
		details: () => ['medical-records', 'detail'],
		detail: (id) => ['medical-records', 'detail', String(id)],
	},

	reviews: {
		all: ['reviews'],
		lists: () => ['reviews', 'list'],
		myList: (params = {}) => ['reviews', 'list', 'my', cleanQueryParams(params)],
		list: (params = {}) => ['reviews', 'list', cleanQueryParams(params)],
		byVet: (vetId, params = {}) => [
			'reviews',
			'list',
			String(vetId),
			cleanQueryParams(params),
		],
	},

	admin: {
		all: ['admin'],
		stats: () => ['admin', 'stats'],
	},
}

export { queryKeys }
