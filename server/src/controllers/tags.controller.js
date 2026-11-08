import { tagsService } from '#services/tags.service.js'

class TagsController {
	getAll = async (req, res) => {
		const tags = await tagsService.getAll()

		res.status(200).json({
			tags
		})
	}

	create = async (req, res) => {
		const tag = await tagsService.create(req.body)

		res.status(201).json({
			tag
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const tag = await tagsService.update(id, req.body)

		res.status(200).json({
			tag
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await tagsService.delete(id)

		res.status(200).json({
		})
	}
}

export const tagsController = new TagsController()
