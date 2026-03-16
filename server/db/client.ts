import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const DB_PATH = 'data/blog.db'
mkdirSync(dirname(DB_PATH), { recursive: true })

const globalForDb = globalThis as unknown as {
  sqlite?: Database.Database
}

const sqlite = globalForDb.sqlite || new Database(DB_PATH)
if (!globalForDb.sqlite) {
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  globalForDb.sqlite = sqlite
}

export const db = drizzle(sqlite)
export { sqlite }
