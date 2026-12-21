// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createAppointment,
	getAppointmentById,
	getAppointments,
	getAvailableSlots,
	updateAppointmentStatus,
} from '@api/appointments.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const APPOINTMENTS_STALE_TIME = QUERY_STALE_TIME.REALTIME

const invalidateAppointmentDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.slots() }),
		queryClient.invalidateQueries({ queryKey: queryKeys.pets.details() }),
		queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
	])

const useAvailableSlots = (params = {}, options = {}) => {
	const { enabled = true, ...restOptions } = options
	const hasRequiredParams = Boolean(
		params?.vetId && params?.serviceId && params?.date
	)

	return useQuery({
		queryKey: queryKeys.appointments.availableSlots(params),
		queryFn: () => getAvailableSlots(params),
		staleTime: APPOINTMENTS_STALE_TIME,
		enabled: hasRequiredParams && enabled,
		...restOptions,
	})
}

const useAppointments = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.appointments.list(params),
		queryFn: () => getAppointments(params),
		staleTime: APPOINTMENTS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useAppointment = (id, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.appointments.detail(id),
		queryFn: () => getAppointmentById(id),
		staleTime: APPOINTMENTS_STALE_TIME,
		enabled: Boolean(id) && enabled,
		...restOptions,
	})
}

const useAppointmentById = useAppointment

const useCreateAppointment = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createAppointment,
		onSuccess: async (response, variables, context) => {
			await invalidateAppointmentDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateAppointmentStatus = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, status } = {}) => updateAppointmentStatus(id, status),
		onSuccess: async (response, variables, context) => {
			await invalidateAppointmentDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useAvailableSlots,
	useAppointments,
	useAppointment,
	useAppointmentById,
	useCreateAppointment,
	useUpdateAppointmentStatus,
}
