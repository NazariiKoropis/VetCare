// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createUser,
	deleteUser,
	getUsers,
	updateUserRole,
} from '@api/users.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const USERS_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const invalidateUserDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.slots() }),
		queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
	])

const useUsers = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.users.list(params),
		queryFn: () => getUsers(params),
		staleTime: USERS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useCreateUser = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createUser,
		onSuccess: async (response, variables, context) => {
			await invalidateUserDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateUserRole = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload } = {}) => updateUserRole(id, payload),
		onSuccess: async (response, variables, context) => {
			await invalidateUserDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteUser = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteUser,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all }),
				queryClient.invalidateQueries({
					queryKey: queryKeys.medicalRecords.all,
				}),
				queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all }),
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

export { useUsers, useCreateUser, useUpdateUserRole, useDeleteUser }