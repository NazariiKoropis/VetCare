import multer from 'multer'
import path from 'path'
import crypto from 'crypto'
import fs from 'fs'
import ApiError from '#utils/api-error.js'

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const MIME_TO_EXT = {
	'image/jpeg': '.jpg',
	'image/jpg': '.jpg',
	'image/png': '.png',
	'image/webp': '.webp'
}

const createDiskStorage = (subfolder, prefix) =>
	multer.diskStorage({
		destination: (req, file, cb) => {
			const targetDir = path.join('uploads', subfolder)

			fs.mkdirSync(targetDir, { recursive: true })

			cb(null, targetDir)
		},
		filename: (req, file, cb) => {
			const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`
			const rawExt = path.extname(file.originalname).toLowerCase()
			const ext = ALLOWED_EXTENSIONS.includes(rawExt) ? rawExt : (MIME_TO_EXT[file.mimetype] || '.jpg')

			cb(null, `${prefix}-${uniqueSuffix}${ext}`)
		}
	})

const imageFileFilter = (req, file, cb) => {
	const ext = path.extname(file.originalname).toLowerCase()

	if (ALLOWED_MIME_TYPES.includes(file.mimetype) && ALLOWED_EXTENSIONS.includes(ext)) {
		cb(null, true)
	} else {
		cb(ApiError.badRequest('Invalid file format. Only JPG, PNG, and WEBP images are allowed'), false)
	}
}

const uploadVetPhoto = multer({
	storage: createDiskStorage('vets', 'vet'),
	fileFilter: imageFileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024 // 5MB limit
	}
})

const uploadPetPhoto = multer({
	storage: createDiskStorage('pets', 'pet'),
	fileFilter: imageFileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024 // 5MB limit
	}
})

export { uploadVetPhoto, uploadPetPhoto }
