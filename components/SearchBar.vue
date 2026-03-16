<template>
  <form class="vc-card p-3 md:p-4" @submit.prevent="$emit('submit')">
    <div class="grid gap-2 md:grid-cols-4 md:gap-3">
      <input
        :value="search"
        type="text"
        placeholder="Поиск по статьям..."
        class="rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-[15px] outline-none ring-0 transition placeholder:text-slate-400 focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)]"
        @input="$emit('update:search', ($event.target as HTMLInputElement).value)"
      />

      <select
        :value="tag"
        class="rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-[15px] outline-none ring-0 transition focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)]"
        @change="$emit('update:tag', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">Все теги</option>
        <option v-for="item in tags" :key="item.id" :value="item.slug">{{ item.name }}</option>
      </select>

      <select
        :value="sort"
        class="rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-[15px] outline-none ring-0 transition focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)]"
        @change="$emit('update:sort', ($event.target as HTMLSelectElement).value)"
      >
        <option value="newest">Сначала новые</option>
        <option value="oldest">Сначала старые</option>
        <option value="title">По заголовку</option>
      </select>

      <button class="rounded-xl bg-teal-600 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-500" type="submit">
        Применить
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import type { Tag } from '~/types/models'

defineProps<{
  search: string
  tag: string
  sort: 'newest' | 'oldest' | 'title'
  tags: Tag[]
}>()

defineEmits<{
  submit: []
  'update:search': [value: string]
  'update:tag': [value: string]
  'update:sort': [value: string]
}>()
</script>
