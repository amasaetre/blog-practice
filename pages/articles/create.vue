<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold tracking-tight">Написать статью</h1>
      <NuxtLink to="/" class="text-sm font-medium text-slate-700 underline">Назад</NuxtLink>
    </div>

    <p class="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
      После отправки статья будет опубликована в ленте. Администратор может отредактировать или удалить ее при необходимости.
    </p>

    <ArticleForm :tags="tags" :allow-publish-toggle="false" submit-label="Опубликовать статью" :on-submit="createArticle" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth']
})

useHead({
  title: 'Написать статью'
})

const router = useRouter()
const { list } = useTags()
const { create } = useArticles()

const { data } = await useAsyncData('tags:create:user', () => list())
const tags = computed(() => data.value?.tags || [])

const createArticle = async (payload: {
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}) => {
  await create({
    ...payload,
    isPublished: true
  })

  await router.push('/')
}
</script>
