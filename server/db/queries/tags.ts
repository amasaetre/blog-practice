import { asc, eq } from 'drizzle-orm'
import { db } from '../client'
import { tags } from '../schema'

const defaultTags: Array<{ name: string; slug: string; aliases?: string[] }> = [
  { name: 'Технологии', slug: 'technology', aliases: ['tekhnologii'] },
  { name: 'Дизайн', slug: 'design', aliases: ['dizain'] },
  { name: 'Программирование', slug: 'programming', aliases: ['programmirovanie'] },
  { name: 'Nuxt', slug: 'nuxt' },
  { name: 'Frontend', slug: 'frontend', aliases: ['frontend'] },
  { name: 'Backend', slug: 'backend', aliases: ['backend'] }
]

export const getAllTags = async () => {
  return db.select().from(tags).orderBy(asc(tags.name))
}

export const ensureSeedTags = async () => {
  const existing = await db.select().from(tags)

  for (const tag of defaultTags) {
    const canonical = existing.find((item) => item.slug === tag.slug)
    if (canonical) {
      await db.update(tags).set({ name: tag.name }).where(eq(tags.id, canonical.id))
      continue
    }

    const foundAlias = existing.find((item) => tag.aliases?.includes(item.slug))

    if (foundAlias) {
      await db.update(tags).set({ name: tag.name, slug: tag.slug }).where(eq(tags.id, foundAlias.id))
      continue
    }

    await db.insert(tags).values({ name: tag.name, slug: tag.slug })
  }
}

export const tagsExist = async (tagIds: number[]) => {
  if (!tagIds.length) return true
  const found = await db.select({ id: tags.id }).from(tags)
  const set = new Set(found.map((item) => item.id))
  return tagIds.every((id) => set.has(id))
}

export const findTagBySlug = async (slug: string) => {
  const rows = await db.select().from(tags).where(eq(tags.slug, slug)).limit(1)
  return rows[0] || null
}
