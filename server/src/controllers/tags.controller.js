import { tagsService } from '#services/tags.service.js'

class TagsController {
	getAll = async (req, res) => {
		const tags = await tagsService.getAll()

		res.status(200).json({
			message: 'Tags fetched successfully',
			tags
		})
	}

	create = async (req, res) => {
		const tag = await tagsService.create(req.body)

		res.status(201).json({
			message: 'Tag created successfully',
			tag
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const tag = await tagsService.update(id, req.body)

		res.status(200).json({
			message: 'Tag updated successfully',
			tag
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await tagsService.delete(id)

		res.status(200).json({
			message: 'Tag deleted successfully'
		})
	}
}

export const tagsController = new TagsController()
