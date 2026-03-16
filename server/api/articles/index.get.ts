import { createError, getQuery } from 'h3'
import { listArticles } from '../../db/queries/articles'
import { getCurrentUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const me = await getCurrentUser(event)

  const page = Number(query.page || 1)
  const limit = Number(query.limit || 10)
  const sort = (query.sort as 'newest' | 'oldest' | 'title') || 'newest'
  const feed = (query.feed as 'fresh' | 'popular' | 'mine') || 'fresh'
  const includeDrafts = query.includeDrafts === 'true' && me?.role === 'admin'

  if (!['newest', 'oldest', 'title'].includes(sort)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный параметр сортировки' })
  }
  if (!['fresh', 'popular', 'mine'].includes(feed)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный режим ленты' })
  }

  return listArticles({
    search: typeof query.search === 'string' ? query.search : undefined,
    tag: typeof query.tag === 'string' ? query.tag : undefined,
    sort,
    feed,
    viewerId: me?.id ?? null,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 50) : 10,
    includeDrafts
  })
})
