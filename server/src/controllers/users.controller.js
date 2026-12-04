import { usersService } from '#services/users.service.js'

class UsersController {
	getAll = async (req, res) => {
		const { users, pagination } = await usersService.getAll(req.query)

		res.status(200).json({
			success: true,
			message: 'Users fetched successfully',
			data: {
				users,
				pagination
			}
		})
	}
}

const usersController = new UsersController()

export { usersController }
