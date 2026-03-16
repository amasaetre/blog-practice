<template>
  <span class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
    {{ tag.name }}
  </span>
</template>

<script setup lang="ts">
import type { Tag } from '~/types/models'

defineProps<{
  tag: Tag
}>()
</script>
