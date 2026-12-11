// API & hooks
import { apiClient } from '@api/axios.js'
import { buildFormData } from '@api/form-data.js'
import { cleanQueryParams } from '@api/query-params.js'

const getMedicalRecords = async (params = {}) => {
	const response = await apiClient.get('/medical-records', {
		params: cleanQueryParams(params),
	})
	return response.data
}

const getMedicalRecordById = async (id) => {
	const response = await apiClient.get(
		`/medical-records/${encodeURIComponent(id)}`
	)
	return response.data
}

const createMedicalRecord = async (payload = {}, attachments = []) => {
	const formData = buildFormData(payload, { attachments })
	const response = await apiClient.post('/medical-records', formData)
	return response.data
}

const updateMedicalRecord = async (id, payload = {}, attachments = []) => {
	const formData = buildFormData(payload, { attachments })
	const response = await apiClient.put(
		`/medical-records/${encodeURIComponent(id)}`,
		formData
	)
	return response.data
}

const downloadMedicalAttachment = async (filename) => {
	const response = await apiClient.get(
		`/medical-records/attachments/${encodeURIComponent(filename)}`,
		{
			responseType: 'blob',
		}
	)
	return response.data
}

const medicalRecordsApi = {
	getMedicalRecords,
	getMedicalRecordById,
	createMedicalRecord,
	updateMedicalRecord,
	downloadMedicalAttachment,
}

export {
	getMedicalRecords,
	getMedicalRecordById,
	createMedicalRecord,
	updateMedicalRecord,
	downloadMedicalAttachment,
	medicalRecordsApi,
}
