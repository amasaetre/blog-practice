<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold tracking-tight">Создать статью</h1>
      <NuxtLink to="/admin/articles" class="text-sm font-medium text-slate-700 underline">Назад</NuxtLink>
    </div>

    <ArticleForm :tags="tags" submit-label="Создать статью" :on-submit="createArticle" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['admin']
})

useHead({
  title: 'Создать статью'
})

const router = useRouter()
const { list } = useTags()
const { create } = useArticles()

const { data } = await useAsyncData('tags:create', () => list())
const tags = computed(() => data.value?.tags || [])

const createArticle = async (payload: {
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}) => {
  await create(payload)
  await router.push('/admin/articles')
}
</script>
