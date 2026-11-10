import multer from 'multer'
import path from 'path'
import crypto from 'crypto'
import ApiError from '#utils/api-error.js'

storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, 'uploads/')
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`
		const ext = path.extname(file.originalname).toLowerCase()
		cb(null, `vet-${uniqueSuffix}${ext}`)
	}
})

fileFilter = (req, file, cb) => {
	const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']

	if (allowedMimeTypes.includes(file.mimetype)) {
		cb(null, true)
	} else {
		cb(ApiError.badRequest('Invalid file format. Only JPG, PNG, and WEBP are allowed'), false)
	}
}

const uploadVetPhoto = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024 // 5MB max
	}
})

export { uploadVetPhoto }
