import ApiError from '#utils/api-error.js'
import { ZodError } from 'zod'

const errorMiddleware = (err, req, res, next) => {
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
		const target = err.meta?.target?.join(', ') || 'field'
		return res.status(409).json({
			success: false,
			message: `An entry with this value for ${target} already exists.`,
			errors: [{ field: target, message: `Value for ${target} must be unique` }]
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
