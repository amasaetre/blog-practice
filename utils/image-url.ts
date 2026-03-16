export const toDisplayImageUrl = (url?: string | null): string => {
  if (!url) return ''

  if (url.startsWith('/uploads/')) {
    return `/api/uploads/${url.slice('/uploads/'.length)}`
  }

  return url
}
