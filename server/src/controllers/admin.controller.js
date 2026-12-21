import { adminService } from '#services/admin.service.js'

class AdminController {
	getStats = async (_req, res) => {
		const stats = await adminService.getStats()

		res.status(200).json({
			success: true,
			message: 'Admin statistics fetched successfully',
			data: {
				stats
			}
		})
	}
}

const adminController = new AdminController()

export { adminController }
