import type { Article, CommentItem, PaginatedArticles } from '~/types/models'

export type ArticleSort = 'newest' | 'oldest' | 'title'

export interface ArticleFilters {
  search?: string
  tag?: string
  sort?: ArticleSort
  feed?: 'fresh' | 'popular' | 'mine'
  page?: number
  limit?: number
  includeDrafts?: boolean
}

export interface ArticlePayload {
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}

export const useArticles = () => {
  const list = async (filters: ArticleFilters = {}) => {
    return $fetch<PaginatedArticles>('/api/articles', {
      query: filters
    })
  }

  const getBySlug = async (slug: string) => {
    return $fetch<{ article: Article; comments: CommentItem[] }>(`/api/articles/slug/${slug}`)
  }

  const getById = async (id: number) => {
    return $fetch<{ article: Article }>(`/api/articles/${id}`)
  }

  const create = async (payload: ArticlePayload) => {
    return $fetch<{ article: Article }>('/api/articles', {
      method: 'POST',
      body: payload
    })
  }

  const update = async (id: number, payload: ArticlePayload) => {
    return $fetch<{ article: Article }>(`/api/articles/${id}`, {
      method: 'PUT',
      body: payload
    })
  }

  const remove = async (id: number) => {
    return $fetch<{ success: boolean }>(`/api/articles/${id}`, {
      method: 'DELETE'
    })
  }

  return { list, getBySlug, getById, create, update, remove }
}
