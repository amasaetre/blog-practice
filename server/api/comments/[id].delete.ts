import { createError, getRouterParam } from 'h3'
import { deleteCommentById } from '../../db/queries/comments'
import { requireAdmin } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const idRaw = getRouterParam(event, 'id')
  const id = Number(idRaw)
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный идентификатор комментария' })
  }

  await deleteCommentById(id)
  return { success: true }
})
