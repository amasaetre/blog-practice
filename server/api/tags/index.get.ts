import { getAllTags } from '../../db/queries/tags'

export default defineEventHandler(async () => {
  const tags = await getAllTags()
  return { tags }
})
