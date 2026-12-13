// External libraries
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// API & hooks
import {
	changePassword,
	getMe,
	getSessions,
	login,
	logout,
	logoutAll,
	register,
	revokeSession,
	updateMe,
} from '@api/auth.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { clearQueryCache, QUERY_STALE_TIME } from '@config/query-client.js'

const AUTH_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const useMe = (options = {}) => {
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.auth.me(),
		queryFn: getMe,
		staleTime: AUTH_STALE_TIME,
		enabled: Boolean(isAuthenticated) && enabled,
		...restOptions,
	})
}

const useSessions = (options = {}) => {
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.auth.sessions(),
		queryFn: getSessions,
		staleTime: AUTH_STALE_TIME,
		enabled: Boolean(isAuthenticated) && enabled,
		...restOptions,
	})
}

const useLogin = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: login,
		onSuccess: async (response, variables, context) => {
			const sessionData = response?.data || {}
			if (sessionData.user && sessionData.accessToken) {
				useAuthStore.getState().setSession(sessionData)
			}

			await queryClient.invalidateQueries({ queryKey: queryKeys.auth.all })
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useRegister = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: register,
		onSuccess: async (response, variables, context) => {
			const sessionData = response?.data || {}
			if (sessionData.user && sessionData.accessToken) {
				useAuthStore.getState().setSession(sessionData)
			}

			await queryClient.invalidateQueries({ queryKey: queryKeys.auth.all })
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useLogout = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSettled, ...restOptions } = options

	return useMutation({
		mutationFn: logout,
		onSettled: async (response, error, variables, context) => {
			useAuthStore.getState().clearSession()
			clearQueryCache(queryClient)
			await onSettled?.(response, error, variables, context)
		},
		...restOptions,
	})
}

const useLogoutAll = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSettled, ...restOptions } = options

	return useMutation({
		mutationFn: logoutAll,
		onSettled: async (response, error, variables, context) => {
			useAuthStore.getState().clearSession()
			clearQueryCache(queryClient)
			await onSettled?.(response, error, variables, context)
		},
		...restOptions,
	})
}

const useUpdateMe = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: updateMe,
		onSuccess: async (response, variables, context) => {
			const updatedUser = response?.data?.user
			if (updatedUser) {
				useAuthStore.getState().updateUser(updatedUser)
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.auth.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
				queryClient.invalidateQueries({ queryKey: queryKeys.vets.all }),
			])
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useChangePassword = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: changePassword,
		onSuccess: async (response, variables, context) => {
			await queryClient.invalidateQueries({
				queryKey: queryKeys.auth.sessions(),
			})
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useRevokeSession = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: revokeSession,
		onSuccess: async (response, variables, context) => {
			await queryClient.invalidateQueries({
				queryKey: queryKeys.auth.sessions(),
			})
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

export {
	useMe,
	useSessions,
	useLogin,
	useRegister,
	useLogout,
	useLogoutAll,
	useUpdateMe,
	useChangePassword,
	useRevokeSession,
}
