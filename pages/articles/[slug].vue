<template>
  <div v-if="data" class="space-y-4">
    <article class="vc-card p-4 md:p-6">
      <div class="mb-4 flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <img
            v-if="authorAvatarUrl"
            :src="authorAvatarUrl"
            :alt="`Аватар автора ${data.article.author.name}`"
            class="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
          />
          <div v-else class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-700">
            {{ authorInitials }}
          </div>
          <div class="min-w-0">
            <p class="truncate text-[15px] font-bold text-slate-900">{{ data.article.author.name }}</p>
            <p class="text-[13px] text-slate-500">{{ formatDate(data.article.createdAt) }}</p>
          </div>
        </div>

        <div v-if="primaryTag" class="relative flex shrink-0 items-center self-center gap-2">
          <span class="inline-flex h-8 items-center rounded-full bg-slate-100 px-3.5 text-xs font-semibold text-slate-700">
            {{ primaryTag.name }}
          </span>

          <div v-if="otherTags.length" class="group relative">
            <span
              class="inline-flex h-8 min-w-8 cursor-default items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-700"
            >
              +{{ otherTags.length }}
            </span>
            <div
              class="pointer-events-none invisible absolute right-0 top-[120%] z-20 w-52 rounded-xl border border-slate-200 bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100"
            >
              <p class="mb-1 px-2 text-xs font-medium text-slate-500">Другие теги</p>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="tag in otherTags"
                  :key="tag.id"
                  class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                >
                  {{ tag.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h1 class="mb-2 text-[22px] font-bold leading-[1.22] tracking-tight text-slate-900 md:text-[24px]">{{ data.article.title }}</h1>
      <p class="mb-4 text-[14px] leading-relaxed text-slate-700 md:text-[15px]">{{ data.article.excerpt }}</p>

      <img
        v-if="articleImageUrl"
        :src="articleImageUrl"
        :alt="data.article.title"
        class="mb-4 aspect-[16/10] w-full rounded-2xl border border-slate-100 object-cover"
      />

      <div class="prose prose-slate max-w-none whitespace-pre-wrap">{{ data.article.content }}</div>
    </article>

    <section id="comments" class="vc-card scroll-mt-24 p-5 md:p-6">
      <div class="mb-4 border-b border-slate-200 pb-3">
        <h2 class="text-xl font-semibold leading-none tracking-tight text-slate-900">{{ comments.length }} {{ pluralizeComments(comments.length) }}</h2>
      </div>

      <CommentForm v-if="user" :on-submit="createComment" />
      <p v-else class="mb-4 text-sm text-slate-600">
        <NuxtLink to="/auth/login" class="font-medium text-slate-900 underline">Войдите</NuxtLink>,
        чтобы оставить комментарий.
      </p>
      <CommentList :comments="comments" :can-delete="user?.role === 'admin'" @delete="deleteComment" />

      <div v-if="comments.length > 1" class="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
        <button type="button" class="text-sm text-teal-600 transition hover:text-teal-500">
          {{ comments.length - 1 }} {{ pluralizeComments(comments.length - 1) }}
        </button>
        <button type="button" class="text-sm text-teal-600 transition hover:text-teal-500">Раскрывать всегда</button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { CommentItem } from '~/types/models'
import { toDisplayImageUrl } from '~/utils/image-url'

const route = useRoute()
const { getBySlug } = useArticles()
const { create, remove } = useComments()
const { user } = useAuth()

const slug = computed(() => String(route.params.slug))
const { data, refresh } = await useAsyncData(`article:${slug.value}`, () => getBySlug(slug.value))
const comments = ref<CommentItem[]>(data.value?.comments || [])
const articleImageUrl = computed(() => toDisplayImageUrl(data.value?.article.imageUrl))
const authorAvatarUrl = computed(() => toDisplayImageUrl(data.value?.article.author.avatarUrl))
const primaryTag = computed(() => data.value?.article.tags[0])
const otherTags = computed(() => data.value?.article.tags.slice(1) || [])
const authorInitials = computed(() =>
  (data.value?.article.author.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'А'
)

watch(
  data,
  (value) => {
    comments.value = value?.comments || []
  },
  { immediate: true }
)

const formatDate = (date: string | number | Date) => dayjs(date).format('D MMMM, YYYY')
const pluralizeComments = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'комментарий'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'комментария'
  return 'комментариев'
}

const createComment = async (content: string) => {
  if (!data.value) return
  await create({ articleId: data.value.article.id, content })
  await refresh()
}

const deleteComment = async (id: number) => {
  await remove(id)
  await refresh()
}

useHead(() => ({
  title: data.value?.article?.title || 'Статья'
}))
</script>
