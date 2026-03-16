import { createError, readBody } from 'h3'
import { createComment } from '../../db/queries/comments'
import { getArticleById } from '../../db/queries/articles'
import { requireUser } from '../../utils/auth'
import { CommentCreateSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const parsed = CommentCreateSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  const article = await getArticleById(parsed.data.articleId)
  if (!article || !article.isPublished) {
    throw createError({ statusCode: 404, statusMessage: 'Статья не найдена' })
  }

  const result = await createComment({
    articleId: parsed.data.articleId,
    userId: user.id,
    content: parsed.data.content
  })

  return { commentId: result.id }
})
