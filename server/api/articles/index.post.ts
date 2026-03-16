import { createError, readBody } from 'h3'
import { createArticle } from '../../db/queries/articles'
import { tagsExist } from '../../db/queries/tags'
import { requireUser } from '../../utils/auth'
import { ArticleCreateSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)

  const body = await readBody(event)
  const parsed = ArticleCreateSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  if (!(await tagsExist(parsed.data.tagIds))) {
    throw createError({ statusCode: 400, statusMessage: 'Выбран один или несколько несуществующих тегов' })
  }

  const payload =
    currentUser.role === 'admin'
      ? parsed.data
      : {
          ...parsed.data,
          isPublished: true
        }

  const article = await createArticle({
    ...payload,
    authorId: currentUser.id
  })
  return { article }
})
