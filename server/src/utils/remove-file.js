import fs from 'fs/promises'
import path, { dirname } from 'path'

const __dirname = dirname(import.meta.filename)
const SERVER_ROOT = path.resolve(__dirname, '../..')
const UPLOADS_ROOT = path.resolve(SERVER_ROOT, 'uploads')

const removeFile = async (fileUrl) => {
	if (!fileUrl || typeof fileUrl !== 'string') return

	const normalizedRelativePath = fileUrl.replace(/^[/\\]+/, '')
	const fullPath = path.resolve(SERVER_ROOT, normalizedRelativePath)

	if (!fullPath.startsWith(UPLOADS_ROOT + path.sep)) {
		return
	}

	await fs.unlink(fullPath).catch(() => {})
}

const removeFiles = async (fileUrls = []) => {
	if (!Array.isArray(fileUrls) || fileUrls.length === 0) return

	await Promise.all(fileUrls.map((fileUrl) => removeFile(fileUrl)))
}

export { removeFile, removeFiles }
