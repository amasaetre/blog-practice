import { getTopBloggers } from '../../db/queries/users'

export default defineEventHandler(async () => {
  const users = await getTopBloggers(3)
  return { users }
})
