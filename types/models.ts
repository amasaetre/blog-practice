export type UserRole = 'user' | 'admin'

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole
  avatarUrl?: string | null
}

export interface Tag {
  id: number
  name: string
  slug: string
}

export interface Article {
  id: number
  author: {
    id: number | null
    name: string
    avatarUrl?: string | null
  }
  title: string
  slug: string
  excerpt: string
  content: string
  imageUrl?: string | null
  isPublished: boolean
  createdAt: string | number | Date
  updatedAt: string | number | Date
  tags: Tag[]
}

export interface CommentItem {
  id: number
  content: string
  createdAt: string | number | Date
  user: AuthUser
}

export interface PaginatedArticles {
  items: Article[]
  total: number
  page: number
  limit: number
  totalPages: number
}
