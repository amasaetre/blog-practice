import { createError, getRouterParam, sendStream, setHeader } from 'h3'
import { createReadStream, existsSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

const mimeByExt: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
}

export default defineEventHandler((event) => {
  const nameRaw = getRouterParam(event, 'name')
  if (!nameRaw) {
    throw createError({ statusCode: 400, statusMessage: 'Не указано имя файла' })
  }

  const safeName = basename(decodeURIComponent(nameRaw))
  const filePath = join(process.cwd(), 'public', 'uploads', safeName)

  if (!existsSync(filePath)) {
    throw createError({ statusCode: 404, statusMessage: 'Изображение не найдено' })
  }

  const ext = extname(safeName).toLowerCase()
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  setHeader(event, 'Content-Type', mimeByExt[ext] || 'application/octet-stream')
  return sendStream(event, createReadStream(filePath))
})
