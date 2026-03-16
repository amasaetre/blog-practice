import { createError } from 'h3'
import type { H3Event } from 'h3'
import { migrateDb } from '../db/migrate'
import { findUserById } from '../db/queries/users'
import { getSessionUserId } from './session'

export const getCurrentUser = async (event: H3Event) => {
  migrateDb()
  const secret = useRuntimeConfig(event).sessionSecret
  const userId = await getSessionUserId(event, secret)
  if (!userId) return null

  return findUserById(userId)
}

export const requireUser = async (event: H3Event) => {
  const user = await getCurrentUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Необходима авторизация' })
  }
  return user
}

export const requireAdmin = async (event: H3Event) => {
  const user = await requireUser(event)
  if (user.role !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Недостаточно прав для выполнения действия' })
  }
  return user
}
