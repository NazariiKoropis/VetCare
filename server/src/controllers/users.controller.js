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

	create = async (req, res) => {
		const user = await usersService.create(req.body)

		res.status(201).json({
			success: true,
			message: 'User created successfully',
			data: {
				user
			}
		})
	}

	updateRole = async (req, res) => {
		const { id } = req.params
		const user = await usersService.updateRole(req.user, id, req.body)

		res.status(200).json({
			success: true,
			message: 'User role updated successfully',
			data: {
				user
			}
		})
	}

	delete = async (req, res) => {
		await usersService.delete(req.user, req.params.id)

		res.status(200).json({
			success: true,
			message: 'User deleted successfully',
			data: null
		})
	}
}

const usersController = new UsersController()

export { usersController }