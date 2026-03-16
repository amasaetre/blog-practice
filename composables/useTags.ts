import type { Tag } from '~/types/models'

export const useTags = () => {
  const list = async () => {
    return $fetch<{ tags: Tag[] }>('/api/tags')
  }

  return { list }
}
