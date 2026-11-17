const validate = (schema, source = 'body') => async (req, res, next) => {
	try {
		req[source] = await schema.parseAsync(req[source])
		next()
	} catch (e) {
		next(e)
	}
}

export default validate
