import ApiError from '#utils/api-error.js'
import { ZodError } from 'zod'

const errorMiddleware = (err, req, res, next) => {
	// 1. If this is our controlled error via ApiError
	if (err instanceof ApiError) {
		return res.status(err.status).json({
			message: err.message,
			...(err.errors.length > 0 && { errors: err.errors })
		})
	}

	// 2. If this is an input validation error from Zod
	if (err instanceof ZodError) {
		const issues = err.issues || err.errors || []
		return res.status(400).json({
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
			message: `An entry with this value for ${target} already exists.`
		})
	}

	console.error('💥 Unhandled Error:', err)

	return res.status(500).json({
		message: 'Internal server error'
	})
}

export default errorMiddleware
