import { desc, eq, sql } from 'drizzle-orm'
import { db } from '../client'
import { articles, comments, users } from '../schema'

export const findUserByEmail = async (email: string) => {
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1)
  return rows[0] || null
}

export const findUserById = async (id: number) => {
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1)
  return rows[0] || null
}

export const createUser = async (input: {
  name: string
  email: string
  passwordHash: string
  role?: 'user' | 'admin'
  avatarUrl?: string | null
}) => {
  const inserted = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      avatarUrl: input.avatarUrl || null,
      role: input.role || 'user'
    })
    .returning()

  const user = inserted[0]
  if (!user) {
    throw new Error('Не удалось создать пользователя')
  }

  return user
}

export const updateUserProfile = async (
  id: number,
  input: {
    name: string
    avatarUrl?: string | null
  }
) => {
  await db
    .update(users)
    .set({
      name: input.name,
      avatarUrl: input.avatarUrl?.trim() || null,
      updatedAt: new Date()
    })
    .where(eq(users.id, id))

  return findUserById(id)
}

export const getTopBloggers = async (limit = 3) => {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
      articlesCount: sql<number>`count(distinct ${articles.id})`,
      commentsCount: sql<number>`count(${comments.id})`
    })
    .from(users)
    .leftJoin(articles, sql`${articles.authorId} = ${users.id} and ${articles.isPublished} = 1`)
    .leftJoin(comments, eq(comments.articleId, articles.id))
    .groupBy(users.id)
    .having(sql`count(distinct ${articles.id}) > 0`)
    .orderBy(desc(sql`count(${comments.id})`), desc(sql`count(distinct ${articles.id})`), users.id)
    .limit(limit)

  const mapped = rows.map((row) => ({
    id: row.id,
    name: row.name,
    avatarUrl: row.avatarUrl,
    articlesCount: Number(row.articlesCount || 0),
    commentsCount: Number(row.commentsCount || 0)
  }))

  const orphanRows = await db
    .select({
      articlesCount: sql<number>`count(distinct ${articles.id})`,
      commentsCount: sql<number>`count(${comments.id})`
    })
    .from(articles)
    .leftJoin(comments, eq(comments.articleId, articles.id))
    .where(sql`${articles.isPublished} = 1 and ${articles.authorId} is null`)

  const orphanStats = orphanRows[0]
  const orphanArticlesCount = Number(orphanStats?.articlesCount || 0)
  const orphanCommentsCount = Number(orphanStats?.commentsCount || 0)

  if (orphanArticlesCount > 0) {
    mapped.push({
      id: 0,
      name: 'Автор блога',
      avatarUrl: null,
      articlesCount: orphanArticlesCount,
      commentsCount: orphanCommentsCount
    })
  }

  return mapped
    .sort((a, b) => b.commentsCount - a.commentsCount || b.articlesCount - a.articlesCount || a.id - b.id)
    .slice(0, limit)
}
