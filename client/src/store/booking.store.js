// External libraries
import { create } from 'zustand'

const INITIAL_BOOKING_STATE = {
	serviceId: '',
	service: null,
	vetId: '',
	vet: null,
	date: '',
	slot: null,
	petId: '',
	notes: '',
}

const useBookingStore = create((set) => ({
	...INITIAL_BOOKING_STATE,

	setService: (service) =>
		set((state) => {
			const nextServiceId = typeof service === 'string' ? service : service?.id || ''
			const nextService = typeof service === 'object' && service !== null ? service : null
			const serviceChanged = state.serviceId !== nextServiceId

			if (!serviceChanged && !nextService) return state

			return {
				serviceId: nextServiceId,
				service: nextService ?? (serviceChanged ? null : state.service),
				slot: serviceChanged ? null : state.slot,
			}
		}),

	setVet: (vet) =>
		set((state) => {
			const nextVetId =
				typeof vet === 'string' ? vet : vet?.userId || vet?.id || ''
			const nextVet = typeof vet === 'object' && vet !== null ? vet : null
			const vetChanged = state.vetId !== nextVetId

			if (!vetChanged && !nextVet) return state

			return {
				vetId: nextVetId,
				vet: nextVet ?? (vetChanged ? null : state.vet),
				slot: vetChanged ? null : state.slot,
			}
		}),

	setDate: (date) =>
		set((state) => ({
			date: date || '',
			slot: state.date !== (date || '') ? null : state.slot,
		})),

	setSlot: (slot) => set({ slot: slot || null }),

	setPetId: (petId) => set({ petId: petId || '' }),

	setNotes: (notes) => set({ notes: notes ?? '' }),

	prefillBooking: ({ service = null, vet = null, date = '', petId = '' } = {}) =>
		set(() => {
			const serviceId =
				typeof service === 'string' ? service : service?.id || ''
			const vetId =
				typeof vet === 'string' ? vet : vet?.userId || vet?.id || ''

			return {
				...INITIAL_BOOKING_STATE,
				serviceId,
				service: typeof service === 'object' ? service : null,
				vetId,
				vet: typeof vet === 'object' ? vet : null,
				date: date || '',
				petId: petId || '',
			}
		}),

	resetBooking: () => set({ ...INITIAL_BOOKING_STATE }),
}))

export { useBookingStore }
