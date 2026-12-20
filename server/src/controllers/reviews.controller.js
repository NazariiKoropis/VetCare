import { reviewsService } from '#services/reviews.service.js'

class ReviewsController {
	getAll = async (req, res) => {
		const { reviews, pagination } = await reviewsService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Reviews fetched successfully',
			data: {
				reviews,
				pagination
			}
		})
	}

	getAllMyReviews = async (req, res) => {
		const { reviews, pagination } = await reviewsService.getAllMyReviews(req.user.id, req.query)

		res.status(200).json({
			success: true,
			message: 'My reviews fetched successfully',
			data: {
				reviews,
				pagination
			}
		})
	}

	getVetReviews = async (req, res) => {
		const { vetId } = req.params
		const { reviews, pagination } = await reviewsService.getVetReviews(vetId, req.query)

		res.status(200).json({
			success: true,
			message: 'Veterinarian reviews fetched successfully',
			data: {
				reviews,
				pagination
			}
		})
	}

	create = async (req, res) => {
		const review = await reviewsService.create(req.user.id, req.body)

		res.status(201).json({
			success: true,
			message: 'Review created successfully',
			data: {
				review
			}
		})
	}

	update = async (req, res) => {
		const { id } = req.params
		const review = await reviewsService.update(req.user.id, id, req.body)

		res.status(200).json({
			success: true,
			message: 'Review updated successfully',
			data: {
				review
			}
		})
	}

	delete = async (req, res) => {
		const { id } = req.params
		await reviewsService.delete(req.user, id)

		res.status(200).json({
			success: true,
			message: 'Review deleted successfully',
			data: null
		})
	}
}

const reviewsController = new ReviewsController()

export { reviewsController }
