// External libraries
import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'

// API & hooks
import {
	createMedicalRecord,
	downloadMedicalAttachment,
	getMedicalRecordById,
	getMedicalRecords,
	updateMedicalRecord,
} from '@api/medical-records.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const MEDICAL_RECORDS_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const invalidateMedicalRecordDependencies = (queryClient) =>
	Promise.all([
		queryClient.invalidateQueries({ queryKey: queryKeys.medicalRecords.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all }),
		queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
	])

const useMedicalRecords = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.medicalRecords.list(params),
		queryFn: () => getMedicalRecords(params),
		staleTime: MEDICAL_RECORDS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

const usePetMedicalRecords = (petId, params = {}, options = {}) => {
	const { enabled = true, ...restOptions } = options
	const mergedParams = { ...params, petId }

	return useQuery({
		queryKey: queryKeys.medicalRecords.list(mergedParams),
		queryFn: () => getMedicalRecords(mergedParams),
		staleTime: MEDICAL_RECORDS_STALE_TIME,
		placeholderData: keepPreviousData,
		enabled: Boolean(petId) && enabled,
		...restOptions,
	})
}

const useMedicalRecord = (id, options = {}) => {
	const { enabled = true, ...restOptions } = options

	return useQuery({
		queryKey: queryKeys.medicalRecords.detail(id),
		queryFn: () => getMedicalRecordById(id),
		staleTime: MEDICAL_RECORDS_STALE_TIME,
		enabled: Boolean(id) && enabled,
		...restOptions,
	})
}

const useMedicalRecordById = useMedicalRecord

const useCreateMedicalRecord = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: (variables = {}) => {
			if (variables && typeof variables === 'object' && 'payload' in variables) {
				return createMedicalRecord(variables.payload, variables.attachments)
			}

			const { attachments = [], ...payload } = variables || {}
			return createMedicalRecord(payload, attachments)
		},
		onSuccess: async (response, variables, context) => {
			await invalidateMedicalRecordDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useUpdateMedicalRecord = (options = {}) => {
	const queryClient = useQueryClient()
	const { onSuccess, ...restOptions } = options

	return useMutation({
		mutationFn: ({ id, payload, attachments = [], ...rest } = {}) => {
			const resolvedPayload = payload !== undefined ? payload : rest
			return updateMedicalRecord(id, resolvedPayload, attachments)
		},
		onSuccess: async (response, variables, context) => {
			await invalidateMedicalRecordDependencies(queryClient)
			await onSuccess?.(response, variables, context)
		},
		...restOptions,
	})
}

const useDownloadMedicalAttachment = (options = {}) => {
	return useMutation({
		mutationFn: downloadMedicalAttachment,
		...options,
	})
}

export {
	useMedicalRecords,
	usePetMedicalRecords,
	useMedicalRecord,
	useMedicalRecordById,
	useCreateMedicalRecord,
	useUpdateMedicalRecord,
	useDownloadMedicalAttachment,
}
