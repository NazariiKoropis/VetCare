// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createPetSpecies,
	deletePetSpecies,
	getPetSpecies,
	updatePetSpecies,
} from '@api/pet-species.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const PET_SPECIES_STALE_TIME = QUERY_STALE_TIME.CATALOG

const invalidatePetSpeciesDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.petSpecies.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.medicalRecords.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
	])

const usePetSpecies = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.petSpecies.list(params),
		queryFn: () => getPetSpecies(params),
		staleTime: PET_SPECIES_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useCreatePetSpecies = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createPetSpecies,
		onSuccess: async (response, variables, context) => {
			await invalidatePetSpeciesDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdatePetSpecies = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updatePetSpecies(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await invalidatePetSpeciesDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeletePetSpecies = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deletePetSpecies,
		onSuccess: async (response, variables, context) => {
			await invalidatePetSpeciesDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	usePetSpecies,
	useCreatePetSpecies,
	useUpdatePetSpecies,
	useDeletePetSpecies,
}
