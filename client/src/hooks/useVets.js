// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createVet,
	deleteVet,
	getVetById,
	getVets,
	updateVet,
} from '@api/vets.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const VETS_STALE_TIME = QUERY_STALE_TIME.CATALOG

const useVets = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.vets.list(params),
		queryFn: () => getVets(params),
		staleTime: VETS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useVet = (id, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.vets.detail(id),
		queryFn: () => getVetById(id),
		staleTime: VETS_STALE_TIME,
		enabled: Boolean(id) && enabled,
		...restOptions,
	})
}

const useVetById = useVet

const useCreateVet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: (variables = {}) => {
			if (variables && typeof variables === 'object' && 'payload' in variables) {
				return createVet(variables.payload, variables.photo)
			}

			const { photo = null, ...payload } = variables || {}
			return createVet(payload, photo)
		},
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateVet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, photo = null, ...rest } = {}) => {
			const resolvedPayload = payload !== undefined ? payload : rest
			return updateVet(id, resolvedPayload, photo)
		},
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
				queryClient.invalidateQueries({
					queryKey: queryKeys.appointments.slots(),
				}),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteVet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteVet,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all }),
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
	useVets,
	useVet,
	useVetById,
	useCreateVet,
	useUpdateVet,
	useDeleteVet,
}
