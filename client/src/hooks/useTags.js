// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import { createTag, deleteTag, getTags, updateTag } from '@api/tags.api.js'
import { queryKeys } from '@hooks/query-keys.js'

const useTags = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.tags.list(params),
		queryFn: () => getTags(params),
		placeholderData: keepPreviousData,
		...options,
	})
}

const useCreateTag = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: createTag,
		onSuccess: async (response, variables, context) => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.tags.all })
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateTag = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, ...rest } = {}) =>
			updateTag(id, payload !== undefined ? payload : rest),
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.tags.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDeleteTag = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: deleteTag,
		onSuccess: async (response, variables, context) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.tags.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export { useTags, useCreateTag, useUpdateTag, useDeleteTag }
