import fs from 'fs/promises'

const validate = (schema) => async (req, res, next) => {
	try {
		req.body = await schema.parseAsync(req.body)
		next()

	} catch (e) {
		if (req.file) {
			await fs.unlink(req.file.path).catch(() => { })
		}
		next(e)
	}
}

export default validate
