<template>
  <div class="mt-4 space-y-3">
    <article v-for="comment in comments" :key="comment.id" class="rounded-xl border border-slate-200 bg-white p-4">
      <div class="mb-2 flex items-start gap-3">
        <img
          v-if="comment.user.avatarUrl"
          :src="toDisplayImageUrl(comment.user.avatarUrl)"
          :alt="`Аватар пользователя ${comment.user.name}`"
          class="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
        />
        <div v-else class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
          {{ getInitials(comment.user.name) }}
        </div>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-slate-900">{{ comment.user.name }}</p>
          <p class="text-xs text-slate-500">{{ formatDate(comment.createdAt) }}</p>
        </div>
      </div>

      <p class="pl-12 text-[15px] leading-relaxed text-slate-700">{{ comment.content }}</p>

      <div v-if="canDelete" class="mt-3 pl-12">
        <button
          class="text-sm font-medium text-red-600 transition hover:text-red-500"
          type="button"
          @click="$emit('delete', comment.id)"
        >
          Удалить
        </button>
      </div>
    </article>

    <p v-if="!comments.length" class="py-4 text-sm text-slate-500">Комментариев пока нет.</p>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { CommentItem } from '~/types/models'
import { toDisplayImageUrl } from '~/utils/image-url'

defineProps<{
  comments: CommentItem[]
  canDelete?: boolean
}>()

defineEmits<{
  delete: [id: number]
}>()

const formatDate = (date: string | number | Date) => dayjs(date).format('D MMMM, YYYY HH:mm')

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'
</script>
