import { createError, getRouterParam, readBody } from 'h3'
import { getArticleById, updateArticle } from '../../db/queries/articles'
import { tagsExist } from '../../db/queries/tags'
import { requireAdmin } from '../../utils/auth'
import { ArticleCreateSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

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

  const body = await readBody(event)
  const parsed = ArticleCreateSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  if (!(await tagsExist(parsed.data.tagIds))) {
    throw createError({ statusCode: 400, statusMessage: 'Выбран один или несколько несуществующих тегов' })
  }

  const article = await updateArticle(id, parsed.data)
  return { article }
})
