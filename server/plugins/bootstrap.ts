import bcrypt from 'bcryptjs'
import { defineNitroPlugin } from 'nitropack/runtime/plugin'
import { migrateDb } from '../db/migrate'
import { findUserByEmail, createUser } from '../db/queries/users'
import { ensureSeedTags } from '../db/queries/tags'

export default defineNitroPlugin(async () => {
  migrateDb()
  await ensureSeedTags()

  const config = useRuntimeConfig()
  const admin = await findUserByEmail(config.adminEmail)

  if (!admin) {
    const passwordHash = await bcrypt.hash(config.adminPassword, 10)
    await createUser({
      name: config.adminName,
      email: config.adminEmail,
      passwordHash,
      role: 'admin'
    })
  }
})