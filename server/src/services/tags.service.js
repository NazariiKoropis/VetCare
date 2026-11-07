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

		const existingTag = await prisma.tag.findUnique({
			where: { name }
		})

		if (existingTag) {
			throw ApiError.conflict('Tag with this name already exists')
		}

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

		if (tagData.name && tagData.name !== tag.name) {
			const duplicateTag = await prisma.tag.findUnique({
				where: { name: tagData.name }
			})

			if (duplicateTag) {
				throw ApiError.conflict('Tag with this name already exists')
			}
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

		// 2. Delete tag (VetTag relations are deleted via onDelete: Cascade in schema)
		await prisma.tag.delete({
			where: { id }
		})

		return { id }
	}
}

export const tagsService = new TagsService()
