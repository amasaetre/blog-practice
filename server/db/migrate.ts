import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { db, sqlite } from './client'

let migrated = false

export const migrateDb = () => {
  if (!migrated) {
    try {
      migrate(db, {
        migrationsFolder: 'drizzle'
      })
    } catch (error) {
      const parts = [
        error instanceof Error ? error.message : String(error),
        error instanceof Error ? error.stack || '' : '',
        (error as { cause?: { message?: string; stack?: string } })?.cause?.message || '',
        (error as { cause?: { message?: string; stack?: string } })?.cause?.stack || ''
      ]
      const message = parts.join(' ').toLowerCase()
      const isKnownDuplicateColumn =
        message.includes('duplicate column name') &&
        (message.includes('author_id') || message.includes('avatar_url') || message.includes('image_url'))

      if (!isKnownDuplicateColumn) {
        throw error
      }
    }
    migrated = true
  }

  // Backward-compatible guard for existing local DBs where migration
  // may not have been applied yet.
  const columns = sqlite.prepare("PRAGMA table_info('articles')").all() as Array<{ name: string }>
  const hasImageUrl = columns.some((column) => column.name === 'image_url')
  if (!hasImageUrl) {
    sqlite.prepare('ALTER TABLE articles ADD COLUMN image_url text').run()
  }

  const hasAuthorId = columns.some((column) => column.name === 'author_id')
  if (!hasAuthorId) {
    sqlite.prepare('ALTER TABLE articles ADD COLUMN author_id integer').run()
  }

  const userColumns = sqlite.prepare("PRAGMA table_info('users')").all() as Array<{ name: string }>
  const hasAvatarUrl = userColumns.some((column) => column.name === 'avatar_url')
  if (!hasAvatarUrl) {
    sqlite.prepare('ALTER TABLE users ADD COLUMN avatar_url text').run()
  }
}
