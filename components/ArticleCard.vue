<template>
  <article
    class="vc-card cursor-pointer overflow-hidden p-4 transition hover:border-slate-300 md:p-6"
    role="button"
    tabindex="0"
    @click="openArticle"
    @keydown.enter.prevent="openArticle"
    @keydown.space.prevent="openArticle"
  >
    <div class="mb-4 flex items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <img
          v-if="authorAvatarUrl"
          :src="authorAvatarUrl"
          :alt="`Аватар автора ${article.author.name}`"
          class="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
        />
        <div v-else class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-700">
          {{ authorInitials }}
        </div>
        <div class="min-w-0">
          <p class="truncate text-[15px] font-bold text-slate-900">{{ article.author.name }}</p>
          <p class="text-[13px] text-slate-500">{{ formattedDate }}</p>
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

    <h2 class="mb-2 text-[22px] font-bold leading-[1.22] tracking-tight text-slate-900 md:text-[24px]">
      <NuxtLink :to="articleLink" class="transition hover:text-teal-700" @click.stop>
        {{ article.title }}
      </NuxtLink>
    </h2>

    <p class="mb-4 text-[14px] leading-relaxed text-slate-700 md:text-[15px]">{{ article.excerpt }}</p>

    <img
      v-if="imageUrl"
      :src="imageUrl"
      :alt="article.title"
      class="mb-4 aspect-[16/10] w-full rounded-2xl border border-slate-100 object-cover"
    />

    <div class="flex flex-wrap items-center gap-5 text-[15px] text-slate-500">
      <span class="inline-flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M12 6v6l4 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
        {{ readingTimeLabel }}
      </span>

      <NuxtLink :to="commentsLink" class="inline-flex items-center gap-1.5 hover:text-slate-700" @click.stop>
        <svg viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        </svg>
        Комментарии
      </NuxtLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { Article } from '~/types/models'
import { toDisplayImageUrl } from '~/utils/image-url'

const props = defineProps<{
  article: Article
}>()
const router = useRouter()

const imageUrl = computed(() => toDisplayImageUrl(props.article.imageUrl))
const authorAvatarUrl = computed(() => toDisplayImageUrl(props.article.author.avatarUrl))
const articleLink = computed(() => `/articles/${props.article.slug}`)
const commentsLink = computed(() => `${articleLink.value}#comments`)
const formattedDate = computed(() => dayjs(props.article.createdAt).format('D MMMM, YYYY'))
const primaryTag = computed(() => props.article.tags[0])
const otherTags = computed(() => props.article.tags.slice(1))
const authorInitials = computed(() =>
  props.article.author.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'А'
)
const readingTimeLabel = computed(() => {
  const words = props.article.content.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 180))
  return `${minutes} мин чтения`
})

const openArticle = () => {
  router.push(articleLink.value)
}
</script>
