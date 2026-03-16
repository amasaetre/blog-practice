<template>
  <div class="space-y-4">
    <section class="grid gap-4">
      <ArticleCard v-for="article in data?.items || []" :key="article.id" :article="article" />
      <p v-if="pending" class="vc-card p-4 text-slate-500">Загрузка статей...</p>
      <p v-else-if="!data?.items.length" class="vc-card p-4 text-slate-500">
        {{ feed === 'mine' && !user ? 'Войдите, чтобы увидеть свои статьи.' : 'Статьи не найдены.' }}
      </p>
    </section>

    <section v-if="data" class="vc-card flex items-center justify-center gap-3 p-3">
      <button
        type="button"
        class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
        :disabled="page <= 1"
        @click="setPage(page - 1)"
      >
        Назад
      </button>
      <span class="text-sm text-slate-600">Страница {{ data.page }} из {{ data.totalPages }}</span>
      <button
        type="button"
        class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
        :disabled="page >= data.totalPages"
        @click="setPage(page + 1)"
      >
        Вперед
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'Лента'
})

const { list } = useArticles()
const { user } = useAuth()
const { search, sort, feed, tag, page, setPage } = useHomeFeedState()

const fetchArticles = () =>
  list({
    search: search.value || undefined,
    tag: tag.value || undefined,
    sort: sort.value,
    feed: feed.value,
    page: page.value,
    limit: 10
  })

const { data, pending, refresh } = await useAsyncData('articles:list', fetchArticles, {
  watch: [search, sort, feed, tag, page]
})

watch([search, sort, feed, tag], async () => {
  if (page.value > 1) {
    setPage(1)
    return
  }
  await refresh()
})
</script>
