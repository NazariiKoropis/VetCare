import fs from 'node:fs/promises'
import path, { dirname } from 'node:path'
import zlib from 'node:zlib'

const __dirname = dirname(import.meta.filename)
const UPLOADS_ROOT = path.resolve(__dirname, '../uploads')

const crcTable = (() => {
	const table = new Uint32Array(256)
	for (let n = 0; n < 256; n++) {
		let c = n
		for (let k = 0; k < 8; k++) {
			c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
		}
		table[n] = c >>> 0
	}
	return table
})()

const crc32 = (buf) => {
	let crc = 0xffffffff
	for (let i = 0; i < buf.length; i++) {
		crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
	}
	return (crc ^ 0xffffffff) >>> 0
}

const pngChunk = (type, data) => {
	const typeBuf = Buffer.from(type, 'ascii')
	const lenBuf = Buffer.alloc(4)
	lenBuf.writeUInt32BE(data.length, 0)
	const crcBuf = Buffer.alloc(4)
	crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
	return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

const buildFallbackPng = (r = 30, g = 63, b = 53) => {
	const width = 64
	const height = 64
	const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
	const ihdr = Buffer.alloc(13)
	ihdr.writeUInt32BE(width, 0)
	ihdr.writeUInt32BE(height, 4)
	ihdr[8] = 8
	ihdr[9] = 2

	const rowSize = 1 + width * 3
	const raw = Buffer.alloc(rowSize * height)
	for (let y = 0; y < height; y++) {
		const rowOffset = y * rowSize
		raw[rowOffset] = 0
		for (let x = 0; x < width; x++) {
			const px = rowOffset + 1 + x * 3
			const border = x < 4 || x >= width - 4 || y < 4 || y >= height - 4
			raw[px] = border ? 255 : r
			raw[px + 1] = border ? 255 : g
			raw[px + 2] = border ? 255 : b
		}
	}

	const idat = zlib.deflateSync(raw)
	return Buffer.concat([
		signature,
		pngChunk('IHDR', ihdr),
		pngChunk('IDAT', idat),
		pngChunk('IEND', Buffer.alloc(0))
	])
}

// Valid minimal 1x1 baseline JPEG and WebP buffers as fallback on fresh clones
const FALLBACK_JPEG = Buffer.from(
	'/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
	'base64'
)

const FALLBACK_WEBP = Buffer.from(
	'UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=',
	'base64'
)

const buildFallbackPdf = (title = 'VetCare Clinical Report') => {
	const safeAscii = title.replace(/[^\x20-\x7E]/g, '') || 'VetCare Clinical Attachment'
	const stream = `BT /F1 14 Tf 50 750 Td (${safeAscii}) Tj ET`
	const objects = [
		'1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
		'2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
		'3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
		`4 0 obj << /Length ${Buffer.byteLength(stream, 'ascii')} >> stream\n${stream}\nendstream endobj\n`,
		'5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n'
	]

	let pdf = '%PDF-1.4\n'
	const offsets = [0]
	for (const obj of objects) {
		offsets.push(Buffer.byteLength(pdf, 'ascii'))
		pdf += obj
	}
	const xrefPos = Buffer.byteLength(pdf, 'ascii')
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
	for (let i = 1; i < offsets.length; i++) {
		pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
	}
	pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
	return Buffer.from(pdf, 'ascii')
}

const resolveUploadDiskPath = (urlPath) => {
	const normalized = urlPath.replace(/^[/\\]+/, '')
	const fullPath = path.resolve(UPLOADS_ROOT, '..', normalized)
	if (!fullPath.startsWith(UPLOADS_ROOT + path.sep)) {
		throw new Error(`Unsafe upload path outside uploads root: ${urlPath}`)
	}
	return fullPath
}

const ensureSingleAsset = async (urlPath) => {
	const fullPath = resolveUploadDiskPath(urlPath)
	await fs.mkdir(path.dirname(fullPath), { recursive: true })

	try {
		const stat = await fs.stat(fullPath)
		if (stat.isFile() && stat.size > 0) {
			return false
		}
	} catch {
		// File missing — generate valid binary fallback below
	}

	const ext = path.extname(fullPath).toLowerCase()
	let buffer
	if (ext === '.pdf') {
		buffer = buildFallbackPdf(`VetCare Document: ${path.basename(fullPath)}`)
	} else if (ext === '.jpg' || ext === '.jpeg') {
		buffer = FALLBACK_JPEG
	} else if (ext === '.webp') {
		buffer = FALLBACK_WEBP
	} else {
		buffer = buildFallbackPng()
	}

	await fs.writeFile(fullPath, buffer)
	return true
}

const ensureUploadAssets = async (urlPaths = []) => {
	const uniquePaths = [...new Set(urlPaths.filter(Boolean))]
	let createdCount = 0

	for (const sub of ['vets', 'pets', 'records']) {
		await fs.mkdir(path.resolve(UPLOADS_ROOT, sub), { recursive: true })
	}

	for (const urlPath of uniquePaths) {
		const created = await ensureSingleAsset(urlPath)
		if (created) createdCount += 1
	}

	return { totalReferenced: uniquePaths.length, createdFallbackCount: createdCount }
}

const cleanupOrphanUploads = async (referencedUrlPaths = []) => {
	const allowedFullPaths = new Set(
		referencedUrlPaths.filter(Boolean).map((urlPath) => resolveUploadDiskPath(urlPath))
	)

	let removedCount = 0
	for (const sub of ['vets', 'pets', 'records']) {
		const dirPath = path.resolve(UPLOADS_ROOT, sub)
		await fs.mkdir(dirPath, { recursive: true })
		const entries = await fs.readdir(dirPath, { withFileTypes: true })

		for (const entry of entries) {
			if (!entry.isFile() || entry.name === '.gitkeep') continue
			const fullPath = path.resolve(dirPath, entry.name)
			if (!allowedFullPaths.has(fullPath)) {
				await fs.unlink(fullPath)
				removedCount += 1
			}
		}
	}

	return removedCount
}

export { UPLOADS_ROOT, ensureUploadAssets, cleanupOrphanUploads }
