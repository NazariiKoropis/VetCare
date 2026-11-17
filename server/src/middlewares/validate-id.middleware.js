import { idSchema } from '#validations/common.validation.js'

const validateId = (paramName = 'id') => async (req, res, next) => {
	try {
		req.params[paramName] = await idSchema.parseAsync(req.params[paramName])
		next()
	} catch (error) {
		next(error)
	}
}

export default validateId
