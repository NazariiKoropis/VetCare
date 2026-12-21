// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createPet,
	deletePet,
	getMyPets,
	getPetById,
	getPets,
	updatePet,
} from '@api/pets.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const PETS_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const usePets = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.pets.list(params),
		queryFn: () => getPets(params),
		staleTime: PETS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useMyPets = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.pets.myList(params),
		queryFn: () => getMyPets(params),
		staleTime: PETS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const usePet = (id, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.pets.detail(id),
		queryFn: () => getPetById(id),
		staleTime: PETS_STALE_TIME,
		enabled: Boolean(id) && enabled,
		...restOptions,
	})
}

const usePetById = usePet

const useCreatePet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: (variables = {}) => {
			if (variables && typeof variables === 'object' && 'payload' in variables) {
				return createPet(variables.payload, variables.photo)
			}

			const { photo = null, ...payload } = variables || {}
			return createPet(payload, photo)
		},
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdatePet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, photo = null, ...rest } = {}) => {
			const resolvedPayload = payload !== undefined ? payload : rest
			return updatePet(id, resolvedPayload, photo)
		},
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all }),
				queryClient.invalidateQueries({
					queryKey: queryKeys.medicalRecords.all,
				}),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeletePet = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deletePet,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	usePets,
	useMyPets,
	usePet,
	usePetById,
	useCreatePet,
	useUpdatePet,
	useDeletePet,
}
