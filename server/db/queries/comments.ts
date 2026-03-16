import { asc, eq } from 'drizzle-orm'
import { db } from '../client'
import { comments, users } from '../schema'

export const getCommentsByArticleId = async (articleId: number) => {
  return db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        avatarUrl: users.avatarUrl
      }
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(eq(comments.articleId, articleId))
    .orderBy(asc(comments.createdAt))
}

export const createComment = async (input: {
  articleId: number
  userId: number
  content: string
}) => {
  const inserted = await db
    .insert(comments)
    .values({
      articleId: input.articleId,
      userId: input.userId,
      content: input.content
    })
    .returning({ id: comments.id })

  const row = inserted[0]
  if (!row) {
    throw new Error('Не удалось создать комментарий')
  }

  return row
}

export const deleteCommentById = async (id: number) => {
  await db.delete(comments).where(eq(comments.id, id))
}
