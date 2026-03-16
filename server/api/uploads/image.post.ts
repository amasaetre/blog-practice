import { createError, readMultipartFormData } from 'h3'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { requireUser } from '../../utils/auth'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default defineEventHandler(async (event) => {
  await requireUser(event)

  const parts = await readMultipartFormData(event)
  const file = parts?.find((part) => part.name === 'file' && part.filename && part.data)
  if (!file?.data || !file.filename) {
    throw createError({ statusCode: 400, statusMessage: 'Файл изображения не найден' })
  }

  if (!file.type || !ALLOWED_TYPES.has(file.type)) {
    throw createError({ statusCode: 400, statusMessage: 'Разрешены только изображения JPG, PNG или WEBP' })
  }

  if (file.data.length > MAX_FILE_SIZE) {
    throw createError({ statusCode: 400, statusMessage: 'Размер изображения не должен превышать 10 МБ' })
  }

  const uploadDir = join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadDir, { recursive: true })

  const originalExt = extname(file.filename).toLowerCase()
  const fallbackExt = file.type === 'image/png' ? '.png' : file.type === 'image/webp' ? '.webp' : '.jpg'
  const ext = originalExt || fallbackExt
  const safeName = `${Date.now()}-${randomUUID()}${ext}`
  const outputPath = join(uploadDir, safeName)

  await writeFile(outputPath, file.data)

  return {
    url: `/api/uploads/${safeName}`
  }
})
