import fs from 'fs/promises'
import ApiError from '#utils/api-error.js'
import { ZodError } from 'zod'

const errorMiddleware = async (err, req, res, next) => {
	if (req.file?.path) {
		await fs.unlink(req.file.path).catch(() => {})
	}

	// 1. If this is our controlled error via ApiError
	if (err instanceof ApiError) {
		return res.status(err.status).json({
			success: false,
			message: err.message,
			errors: err.errors.length > 0 ? err.errors : []
		})
	}

	// 2. If this is an input validation error from Zod
	if (err instanceof ZodError) {
		const issues = err.issues || err.errors || []
		return res.status(400).json({
			success: false,
			message: 'Input validation error',
			errors: issues.map(e => ({
				field: e.path.join('.'),
				message: e.message
			}))
		})
	}

	// 3. If this is a Prisma specific error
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

	console.error('💥 Unhandled Error:', err)

	return res.status(500).json({
		success: false,
		message: 'Internal server error',
		errors: []
	})
}

export default errorMiddleware
