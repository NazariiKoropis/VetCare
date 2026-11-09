import { idSchema } from '#validations/common.validation.js'

const validateId = async (req, res, next) => {
	try {
		req.params.id = await idSchema.parseAsync(req.params.id)
		next()
	} catch (error) {
		next(error)
	}
}

export default validateId
