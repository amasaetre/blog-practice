import bcrypt from 'bcryptjs'
import { createError, readBody } from 'h3'
import { findUserByEmail } from '../../db/queries/users'
import { setSessionCookie } from '../../utils/session'
import { UserLoginSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = UserLoginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  const user = await findUserByEmail(parsed.data.email)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Неверный email или пароль' })
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'Неверный email или пароль' })
  }

  await setSessionCookie(event, user.id, useRuntimeConfig(event).sessionSecret)

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl
    }
  }
})
