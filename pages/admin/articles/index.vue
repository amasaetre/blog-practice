<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold tracking-tight">Модерация статей</h1>
      <NuxtLink to="/admin/articles/create" class="rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500">
        Новая статья
      </NuxtLink>
    </div>

    <div class="space-y-3">
      <article v-for="article in data?.items || []" :key="article.id" class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-lg font-semibold">{{ article.title }}</p>
            <p class="text-sm text-slate-600">
              {{ article.isPublished ? 'Опубликована' : 'Черновик' }} • {{ formatDate(article.createdAt) }}
            </p>
          </div>
          <div class="flex gap-2">
            <NuxtLink :to="`/admin/articles/${article.id}/edit`" class="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              Редактировать
            </NuxtLink>
            <button class="rounded-xl border border-red-300 px-3 py-2 text-sm text-red-600" @click="removeArticle(article.id)">
              Удалить
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

definePageMeta({
  middleware: ['admin']
})

useHead({
  title: 'Модерация статей'
})

const { list, remove } = useArticles()

const fetchArticles = () =>
  list({
    sort: 'newest',
    page: 1,
    limit: 100,
    includeDrafts: true
  })

const { data, refresh } = await useAsyncData('admin:articles', fetchArticles)

const removeArticle = async (id: number) => {
  await remove(id)
  await refresh()
}

const formatDate = (date: string | number | Date) => dayjs(date).format('D MMMM, YYYY')
</script>
