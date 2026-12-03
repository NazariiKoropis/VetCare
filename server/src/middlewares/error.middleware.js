import fs from 'fs/promises'
import multer from 'multer'
import { ZodError } from 'zod'
import ApiError from '#utils/api-error.js'

const cleanupUploadedFiles = async (req) => {
	const pathsToDelete = []

	if (req.file?.path) {
		pathsToDelete.push(req.file.path)
	}

	if (Array.isArray(req.files)) {
		for (const file of req.files) {
			if (file?.path) pathsToDelete.push(file.path)
		}
	} else if (req.files && typeof req.files === 'object') {
		for (const fileList of Object.values(req.files)) {
			if (Array.isArray(fileList)) {
				for (const file of fileList) {
					if (file?.path) pathsToDelete.push(file.path)
				}
			}
		}
	}

	if (pathsToDelete.length > 0) {
		await Promise.all(pathsToDelete.map((filePath) => fs.unlink(filePath).catch(() => {})))
	}
}

const errorMiddleware = async (err, req, res, next) => {
	await cleanupUploadedFiles(req)

	// 1. Controlled application error via ApiError
	if (err instanceof ApiError) {
		return res.status(err.status).json({
			success: false,
			message: err.message,
			errors: err.errors.length > 0 ? err.errors : []
		})
	}

	// 2. Multer upload error (size, count, unexpected field)
	if (err instanceof multer.MulterError) {
		return res.status(400).json({
			success: false,
			message: err.message,
			errors: err.field ? [{ field: err.field, message: err.message }] : []
		})
	}

	// 3. Input validation error from Zod
	if (err instanceof ZodError) {
		const issues = err.issues || err.errors || []
		return res.status(400).json({
			success: false,
			message: 'Input validation error',
			errors: issues.map((e) => ({
				field: e.path.join('.'),
				message: e.message
			}))
		})
	}

	// 4. Prisma-specific errors
	if (err.code === 'P2002') {
		const target = Array.isArray(err.meta?.target)
			? err.meta.target.join(', ')
			: err.meta?.target || 'field'
		return res.status(409).json({
			success: false,
			message: `An entry with this value for ${target} already exists.`,
			errors: [{ field: target, message: `Value for ${target} must be unique` }]
		})
	}

	if (err.code === 'P2003') {
		const field = err.meta?.field_name || 'reference'
		return res.status(400).json({
			success: false,
			message: `Invalid reference in field ${field}. Related record does not exist.`,
			errors: [{ field, message: 'Related record not found' }]
		})
	}

	if (err.code === 'P2025') {
		const cause = err.meta?.cause || 'Requested record was not found'
		return res.status(404).json({
			success: false,
			message: cause,
			errors: []
		})
	}

	if (err.code === 'P2034' || err.code === '40001') {
		return res.status(409).json({
			success: false,
			message: 'Transaction conflict due to concurrent modification. Please retry your request.',
			errors: []
		})
	}

	console.error('💥 Unhandled Error:', err)

	return res.status(500).json({
		success: false,
		message: 'Internal server error',
		errors: []
	})
}

export default errorMiddleware
