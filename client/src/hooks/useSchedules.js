// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createBulkSchedules,
	createSchedule,
	deleteSchedule,
	getVetSchedules,
	updateSchedule,
} from '@api/schedules.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const SCHEDULES_STALE_TIME = QUERY_STALE_TIME.REALTIME

const invalidateScheduleDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.slots() }),
		queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
	])

const useVetSchedules = (vetId, params = {}, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.schedules.byVet(vetId, params),
		queryFn: () => getVetSchedules(vetId, params),
		staleTime: SCHEDULES_STALE_TIME,
		placeholderData: keepPreviousData,
		enabled: Boolean(vetId) && enabled,
		...restOptions,
	})
}

const useCreateSchedule = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createSchedule,
		onSuccess: async (response, variables, context) => {
			await invalidateScheduleDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useCreateBulkSchedules = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createBulkSchedules,
		onSuccess: async (response, variables, context) => {
			await invalidateScheduleDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateSchedule = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updateSchedule(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await invalidateScheduleDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteSchedule = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteSchedule,
		onSuccess: async (response, variables, context) => {
			await invalidateScheduleDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useVetSchedules,
	useCreateSchedule,
	useCreateBulkSchedules,
	useUpdateSchedule,
	useDeleteSchedule,
}
