<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold tracking-tight">Редактировать статью</h1>
      <NuxtLink to="/admin/articles" class="text-sm font-medium text-slate-700 underline">Назад</NuxtLink>
    </div>

    <ArticleForm
      v-if="initialValue"
      :tags="tags"
      :initial-value="initialValue"
      submit-label="Обновить статью"
      :on-submit="updateArticle"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['admin']
})

const route = useRoute()
const router = useRouter()
const { list } = useTags()
const { getById, update } = useArticles()

const id = computed(() => Number(route.params.id))

const [{ data: tagData }, { data: articleData }] = await Promise.all([
  useAsyncData('tags:edit', () => list()),
  useAsyncData(`article:edit:${id.value}`, () => getById(id.value))
])

const tags = computed(() => tagData.value?.tags || [])
const initialValue = computed(() => {
  const article = articleData.value?.article
  if (!article) return null
  return {
    title: article.title,
    excerpt: article.excerpt,
    content: article.content,
    imageUrl: article.imageUrl || '',
    tagIds: article.tags.map((tag) => tag.id),
    isPublished: article.isPublished
  }
})

useHead(() => ({
  title: initialValue.value ? `Редактирование: ${initialValue.value.title}` : 'Редактировать статью'
}))

const updateArticle = async (payload: {
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}) => {
  await update(id.value, payload)
  await router.push('/admin/articles')
}
</script>
