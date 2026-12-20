// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createReview,
	deleteReview,
	getMyReviews,
	getReviews,
	getVetReviews,
	updateReview,
} from '@api/reviews.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const REVIEWS_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const invalidateReviewDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
	])

const useReviews = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.reviews.list(params),
		queryFn: () => getReviews(params),
		staleTime: REVIEWS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const useVetReviews = (vetId, params = {}, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.reviews.byVet(vetId, params),
		queryFn: () => getVetReviews(vetId, params),
		staleTime: REVIEWS_STALE_TIME,
		placeholderData: keepPreviousData,
		enabled: Boolean(vetId) && enabled,
		...restOptions,
	})
}

const useMyReviews = (params = {}, options = {}) => {
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.reviews.myList(params),
		queryFn: () => getMyReviews(params),
		staleTime: REVIEWS_STALE_TIME,
		placeholderData: keepPreviousData,
		enabled: Boolean(isAuthenticated) && enabled,
		...restOptions,
	})
}

const useCreateReview = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createReview,
		onSuccess: async (response, variables, context) => {
			await invalidateReviewDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateReview = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updateReview(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await invalidateReviewDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteReview = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteReview,
		onSuccess: async (response, variables, context) => {
			await invalidateReviewDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useReviews,
	useVetReviews,
	useMyReviews,
	useCreateReview,
	useUpdateReview,
	useDeleteReview,
}
