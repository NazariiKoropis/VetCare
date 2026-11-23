import { tagsService } from '#services/tags.service.js'

class TagsController {
	getAll = async (req, res) => {
		const { tags, pagination } = await tagsService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Tags fetched successfully',
			data: {
				tags,
				pagination
			}
		})
	}

	create = async (req, res) => {
		const tag = await tagsService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'Tag created successfully',
			data: { tag }
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const tag = await tagsService.update(id, req.body)

		res.status(200).json({
			success: true,
			message: 'Tag updated successfully',
			data: { tag }
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await tagsService.delete(id)

		res.status(200).json({
			success: true,
			message: 'Tag deleted successfully',
			data: null
		})
	}
}

const tagsController = new TagsController()

export { tagsController }
