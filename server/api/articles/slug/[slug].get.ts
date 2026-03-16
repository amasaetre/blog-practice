import { createError, getRouterParam } from 'h3'
import { getArticleBySlug } from '../../../db/queries/articles'
import { getCommentsByArticleId } from '../../../db/queries/comments'
import { getCurrentUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Не передан slug статьи' })
  }

  const currentUser = await getCurrentUser(event)
  const includeDraft = currentUser?.role === 'admin'
  const article = await getArticleBySlug(slug, includeDraft)

  if (!article) {
    throw createError({ statusCode: 404, statusMessage: 'Статья не найдена' })
  }

  const comments = await getCommentsByArticleId(article.id)
  return { article, comments }
})
