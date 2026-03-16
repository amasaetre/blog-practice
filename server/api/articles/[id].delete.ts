import { createError, getRouterParam } from 'h3'
import { deleteArticle, getArticleById } from '../../db/queries/articles'
import { requireAdmin } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const idRaw = getRouterParam(event, 'id')
  const id = Number(idRaw)
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный идентификатор статьи' })
  }

  const existing = await getArticleById(id)
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Статья не найдена' })
  }

  await deleteArticle(id)
  return { success: true }
})
