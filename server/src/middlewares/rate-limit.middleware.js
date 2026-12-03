import rateLimit from 'express-rate-limit'

const createRateLimiter = ({ windowMs, max, message }) =>
	rateLimit({
		windowMs,
		max,
		standardHeaders: true,
		legacyHeaders: false,
		handler: (req, res) => {
			res.status(429).json({
				success: false,
				message,
				errors: []
			})
		}
	})

const apiLimiter = createRateLimiter({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 300,
	message: 'Too many requests from this IP, please try again later'
})

const authLimiter = createRateLimiter({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 15,
	message: 'Too many authentication attempts, please try again in 15 minutes'
})

const refreshLimiter = createRateLimiter({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 30,
	message: 'Too many token refresh attempts, please try again later'
})

export { apiLimiter, authLimiter, refreshLimiter }
