import { prisma } from '#configs/prisma.js'
import ApiError from '#utils/api-error.js'

class TagsService {
	async getAll() {
		return await prisma.tag.findMany({
			orderBy: {
				name: 'asc'
			}
		})
	}

	async create(tagData) {
		const { name, color } = tagData

		return await prisma.tag.create({
			data: {
				name,
				color
			}
		})
	}

	async update(id, tagData) {
		const tag = await prisma.tag.findUnique({
			where: { id }
		})

		if (!tag) {
			throw ApiError.notFound('Tag not found')
		}

		return await prisma.tag.update({
			where: { id },
			data: tagData
		})
	}

	async delete(id) {

		const tag = await prisma.tag.findUnique({
			where: { id }
		})

		if (!tag) {
			throw ApiError.notFound('Tag not found')
		}

		await prisma.tag.delete({
			where: { id }
		})

		return { id }
	}
}

const tagsService = new TagsService()

export { tagsService }
