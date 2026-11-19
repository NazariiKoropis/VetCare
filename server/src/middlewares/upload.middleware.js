import multer from 'multer'
import path, { dirname } from 'path'
import crypto from 'crypto'
import fs from 'fs'
import ApiError from '#utils/api-error.js'

const __dirname = dirname(import.meta.filename)
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads')

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

const RECORD_MIME_TYPES = [...IMAGE_MIME_TYPES, 'application/pdf']
const RECORD_EXTENSIONS = [...IMAGE_EXTENSIONS, '.pdf']

const MIME_TO_EXT = {
	'image/jpeg': '.jpg',
	'image/jpg': '.jpg',
	'image/png': '.png',
	'image/webp': '.webp',
	'application/pdf': '.pdf'
}

const createDiskStorage = (subfolder, prefix, allowedExtensions = IMAGE_EXTENSIONS) =>
	multer.diskStorage({
		destination: (req, file, cb) => {
			const targetDir = path.resolve(UPLOADS_ROOT, subfolder)

			if (!targetDir.startsWith(UPLOADS_ROOT + path.sep)) {
				return cb(ApiError.badRequest('Invalid upload destination path'), false)
			}

			fs.mkdirSync(targetDir, { recursive: true })

			cb(null, targetDir)
		},
		filename: (req, file, cb) => {
			const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`
			const rawExt = path.extname(file.originalname).toLowerCase()
			const ext = allowedExtensions.includes(rawExt) ? rawExt : (MIME_TO_EXT[file.mimetype] || '.jpg')

			cb(null, `${prefix}-${uniqueSuffix}${ext}`)
		}
	})

const createFileFilter = (allowedMimes, allowedExts, errorMessage) => (req, file, cb) => {
	const ext = path.extname(file.originalname).toLowerCase()

	if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
		cb(null, true)
	} else {
		cb(ApiError.badRequest(errorMessage), false)
	}
}

const imageFileFilter = createFileFilter(
	IMAGE_MIME_TYPES,
	IMAGE_EXTENSIONS,
	'Invalid file format. Only JPG, PNG, and WEBP images are allowed'
)

const recordFileFilter = createFileFilter(
	RECORD_MIME_TYPES,
	RECORD_EXTENSIONS,
	'Invalid file format. Only JPG, PNG, WEBP images and PDF documents are allowed'
)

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

const uploadRecordFiles = multer({
	storage: createDiskStorage('records', 'record', RECORD_EXTENSIONS),
	fileFilter: recordFileFilter,
	limits: {
		fileSize: 10 * 1024 * 1024 // 10MB limit per file for scans/PDFs
	}
})

export { uploadVetPhoto, uploadPetPhoto, uploadRecordFiles }
