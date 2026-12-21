// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createService,
	deleteService,
	getServiceById,
	getServices,
	updateService,
} from '@api/services.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const SERVICES_STALE_TIME = QUERY_STALE_TIME.CATALOG

const useServices = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.services.list(params),
		queryFn: () => getServices(params),
		staleTime: SERVICES_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useService = (id, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.services.detail(id),
		queryFn: () => getServiceById(id),
		staleTime: SERVICES_STALE_TIME,
		enabled: Boolean(id) && enabled,
		...restOptions,
	})
}

const useServiceById = useService

const useCreateService = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createService,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.services.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateService = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updateService(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.services.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({
					queryKey: queryKeys.appointments.slots(),
				}),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteService = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteService,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.services.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({
					queryKey: queryKeys.appointments.slots(),
				}),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useServices,
	useService,
	useServiceById,
	useCreateService,
	useUpdateService,
	useDeleteService,
}
