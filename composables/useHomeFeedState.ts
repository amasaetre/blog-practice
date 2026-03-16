export const useHomeFeedState = () => {
  const searchDraft = useState<string>('home:search:draft', () => '')
  const search = useState<string>('home:search', () => '')
  const sort = useState<'newest' | 'oldest'>('home:sort', () => 'newest')
  const feed = useState<'fresh' | 'popular' | 'mine'>('home:feed', () => 'fresh')
  const tag = useState<string>('home:tag', () => '')
  const page = useState<number>('home:page', () => 1)

  const applySearch = () => {
    search.value = searchDraft.value.trim()
  }

  const setSort = (value: 'newest' | 'oldest') => {
    sort.value = value
  }

  const setFeed = (value: 'fresh' | 'popular' | 'mine') => {
    feed.value = value
    page.value = 1
  }

  const setTag = (value: string) => {
    tag.value = value
    page.value = 1
  }

  const setPage = (value: number) => {
    page.value = Math.max(1, value)
  }

  return {
    searchDraft,
    search,
    sort,
    feed,
    tag,
    page,
    applySearch,
    setSort,
    setFeed,
    setTag,
    setPage
  }
}
