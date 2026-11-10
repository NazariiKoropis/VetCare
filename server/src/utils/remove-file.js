import fs from 'fs/promises'
import path from 'path'

const removeFile = async (fileUrl) => {
	if (!fileUrl) return
	const fullPath = path.join(process.cwd(), fileUrl)
	await fs.unlink(fullPath).catch(() => { })
}

export { removeFile }
