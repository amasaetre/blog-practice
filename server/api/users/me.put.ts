import { createError, readBody } from 'h3'
import { updateUserProfile } from '../../db/queries/users'
import { requireUser } from '../../utils/auth'
import { UserProfileUpdateSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const body = await readBody(event)
  const parsed = UserProfileUpdateSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  const updated = await updateUserProfile(currentUser.id, {
    name: parsed.data.name.trim(),
    avatarUrl: parsed.data.avatarUrl || null
  })

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Пользователь не найден' })
  }

  return {
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      avatarUrl: updated.avatarUrl
    }
  }
})
