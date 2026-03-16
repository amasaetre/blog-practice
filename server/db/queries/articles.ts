import { and, asc, desc, eq, inArray, like, or, sql } from 'drizzle-orm'
import slugify from 'slugify'
import { db } from '../client'
import { articleTags, articles, comments, tags, users } from '../schema'

export type ArticleSort = 'newest' | 'oldest' | 'title'

export interface ArticleListParams {
  search?: string
  tag?: string
  sort?: ArticleSort
  feed?: 'fresh' | 'popular' | 'mine'
  viewerId?: number | null
  page?: number
  limit?: number
  includeDrafts?: boolean
}

const resolveOrder = (sort: ArticleSort | undefined) => {
  if (sort === 'oldest') return asc(articles.createdAt)
  if (sort === 'title') return asc(articles.title)
  return desc(articles.createdAt)
}

const makeSlug = (title: string) => slugify(title, { lower: true, strict: true, trim: true })

const ensureUniqueSlug = async (title: string, excludeId?: number) => {
  const base = makeSlug(title)
  let candidate = base
  let counter = 1

  while (true) {
    const existing = await db.select({ id: articles.id }).from(articles).where(eq(articles.slug, candidate)).limit(1)
    if (!existing[0] || existing[0].id === excludeId) {
      return candidate
    }
    candidate = `${base}-${counter}`
    counter += 1
  }
}

const attachTags = async <T extends { id: number; authorId: number | null; authorName: string | null; authorAvatarUrl: string | null }>(articleRows: T[]) => {
  if (!articleRows.length) {
    return articleRows.map((article) => ({
      ...article,
      author: { id: article.authorId, name: article.authorName || 'Автор блога', avatarUrl: article.authorAvatarUrl || null },
      tags: [] as Array<{ id: number; name: string; slug: string }>
    }))
  }

  const ids = articleRows.map((row) => row.id)
  const tagRows = await db
    .select({
      articleId: articleTags.articleId,
      id: tags.id,
      name: tags.name,
      slug: tags.slug
    })
    .from(articleTags)
    .innerJoin(tags, eq(tags.id, articleTags.tagId))
    .where(inArray(articleTags.articleId, ids))

  const grouped = new Map<number, Array<{ id: number; name: string; slug: string }>>()
  for (const row of tagRows) {
    if (!grouped.has(row.articleId)) grouped.set(row.articleId, [])
    grouped.get(row.articleId)!.push({ id: row.id, name: row.name, slug: row.slug })
  }

  return articleRows.map((article) => {
    const { authorId, authorName, authorAvatarUrl, ...rest } = article
    return {
      ...rest,
      author: { id: authorId, name: authorName || 'Автор блога', avatarUrl: authorAvatarUrl || null },
      tags: grouped.get(article.id) || []
    }
  })
}

export const listArticles = async ({
  search,
  tag,
  sort = 'newest',
  feed = 'fresh',
  viewerId = null,
  page = 1,
  limit = 10,
  includeDrafts = false
}: ArticleListParams) => {
  const conditions = []

  if (!includeDrafts) {
    conditions.push(eq(articles.isPublished, true))
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`
    conditions.push(or(like(articles.title, term), like(articles.excerpt, term), like(articles.content, term))!)
  }

  if (tag?.trim()) {
    conditions.push(sql`exists (
      select 1 from article_tags at
      inner join tags t on t.id = at.tag_id
      where at.article_id = ${articles.id}
      and t.slug = ${tag.trim()}
    )`)
  }

  if (feed === 'mine') {
    if (!viewerId) {
      return {
        items: [],
        total: 0,
        page,
        limit,
        totalPages: 1
      }
    }
    conditions.push(eq(articles.authorId, viewerId))
  }

  const whereClause = conditions.length ? and(...conditions) : undefined
  const offset = (page - 1) * limit

  const baseQuery = db
    .select({
      id: articles.id,
      authorId: articles.authorId,
      authorName: users.name,
      authorAvatarUrl: users.avatarUrl,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      imageUrl: articles.imageUrl,
      isPublished: articles.isPublished,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt,
      commentCount: sql<number>`count(${comments.id})`
    })
    .from(articles)
    .leftJoin(users, eq(users.id, articles.authorId))
    .leftJoin(comments, eq(comments.articleId, articles.id))
    .where(whereClause)
    .groupBy(articles.id, users.id)

  const orderedQuery =
    feed === 'popular'
      ? baseQuery.orderBy(desc(sql`count(${comments.id})`), desc(articles.createdAt))
      : baseQuery.orderBy(resolveOrder(sort))

  const rows = await orderedQuery.limit(limit).offset(offset)

  const countRows = await db.select({ count: sql<number>`count(*)` }).from(articles).where(whereClause)
  const count = Number(countRows[0]?.count || 0)

  return {
    items: await attachTags(rows),
    total: count,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(count / limit))
  }
}

export const getArticleBySlug = async (slug: string, includeDraft = false) => {
  const conditions = includeDraft ? [eq(articles.slug, slug)] : [eq(articles.slug, slug), eq(articles.isPublished, true)]

  const row = await db
    .select({
      id: articles.id,
      authorId: articles.authorId,
      authorName: users.name,
      authorAvatarUrl: users.avatarUrl,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      imageUrl: articles.imageUrl,
      isPublished: articles.isPublished,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt
    })
    .from(articles)
    .leftJoin(users, eq(users.id, articles.authorId))
    .where(and(...conditions))
    .limit(1)

  if (!row[0]) return null
  return (await attachTags(row))[0]
}

export const getArticleById = async (id: number) => {
  const rows = await db
    .select({
      id: articles.id,
      authorId: articles.authorId,
      authorName: users.name,
      authorAvatarUrl: users.avatarUrl,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      imageUrl: articles.imageUrl,
      isPublished: articles.isPublished,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt
    })
    .from(articles)
    .leftJoin(users, eq(users.id, articles.authorId))
    .where(eq(articles.id, id))
    .limit(1)

  if (!rows[0]) return null
  return (await attachTags(rows))[0]
}

const replaceArticleTags = async (articleId: number, tagIds: number[]) => {
  await db.delete(articleTags).where(eq(articleTags.articleId, articleId))
  if (!tagIds.length) return
  await db.insert(articleTags).values(tagIds.map((tagId) => ({ articleId, tagId })))
}

export const createArticle = async (input: {
  authorId: number
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}) => {
  const slug = await ensureUniqueSlug(input.title)

  const inserted = await db
    .insert(articles)
    .values({
      authorId: input.authorId,
      title: input.title,
      slug,
      excerpt: input.excerpt,
      content: input.content,
      imageUrl: input.imageUrl?.trim() || null,
      isPublished: input.isPublished,
      updatedAt: new Date()
    })
    .returning({ id: articles.id })

  const articleId = inserted[0]?.id
  if (!articleId) {
    throw new Error('Не удалось создать статью')
  }
  await replaceArticleTags(articleId, input.tagIds)

  return getArticleById(articleId)
}

export const updateArticle = async (
  id: number,
  input: {
    title: string
    excerpt: string
    content: string
    imageUrl?: string
    tagIds: number[]
    isPublished: boolean
  }
) => {
  const slug = await ensureUniqueSlug(input.title, id)

  await db
    .update(articles)
    .set({
      title: input.title,
      slug,
      excerpt: input.excerpt,
      content: input.content,
      imageUrl: input.imageUrl?.trim() || null,
      isPublished: input.isPublished,
      updatedAt: new Date()
    })
    .where(eq(articles.id, id))

  await replaceArticleTags(id, input.tagIds)
  return getArticleById(id)
}

export const deleteArticle = async (id: number) => {
  await db.delete(articles).where(eq(articles.id, id))
}
