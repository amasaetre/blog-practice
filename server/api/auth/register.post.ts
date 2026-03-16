import bcrypt from 'bcryptjs'
import { createError, readBody } from 'h3'
import { createUser, findUserByEmail } from '../../db/queries/users'
import { setSessionCookie } from '../../utils/session'
import { UserRegisterSchema } from '../../utils/validation'
import { getFirstZodErrorMessage } from '../../utils/zod-errors'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = UserRegisterSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: getFirstZodErrorMessage(parsed.error) })
  }

  const { name, email, password } = parsed.data
  const existing = await findUserByEmail(email)
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Пользователь с таким email уже существует' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await createUser({ name, email, passwordHash, role: 'user' })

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
