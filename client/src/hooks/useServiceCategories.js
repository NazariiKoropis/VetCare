// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createServiceCategory,
	deleteServiceCategory,
	getServiceCategories,
	updateServiceCategory,
} from '@api/service-categories.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const SERVICE_CATEGORIES_STALE_TIME = QUERY_STALE_TIME.CATALOG

const invalidateServiceCategoryDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({
			queryKey: queryKeys.serviceCategories.all,
		}),
		queryClient.invalidateQueries({ queryKey: queryKeys.services.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
	])

const useServiceCategories = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.serviceCategories.list(params),
		queryFn: () => getServiceCategories(params),
		staleTime: SERVICE_CATEGORIES_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useCreateServiceCategory = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createServiceCategory,
		onSuccess: async (response, variables, context) => {
			await invalidateServiceCategoryDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateServiceCategory = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updateServiceCategory(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await invalidateServiceCategoryDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteServiceCategory = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteServiceCategory,
		onSuccess: async (response, variables, context) => {
			await invalidateServiceCategoryDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useServiceCategories,
	useCreateServiceCategory,
	useUpdateServiceCategory,
	useDeleteServiceCategory,
}
