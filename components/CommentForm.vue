<template>
  <form class="rounded-2xl border border-slate-200 bg-slate-50 p-4" @submit.prevent="handleSubmit">
    <label class="sr-only" for="comment-content">Комментарий</label>
    <div class="relative">
      <textarea
        id="comment-content"
        v-model="content"
        rows="4"
        class="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-0 transition placeholder:text-slate-400 focus:border-slate-500"
        placeholder="Комментарий..."
      />
      <button
        class="absolute bottom-4 right-4 inline-flex pb-3 pt-2.5 items-center justify-center rounded-xl bg-teal-600 px-4 text-xs font-semibold leading-none text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        :disabled="loading"
      >
        {{ loading ? 'Отправка...' : 'Отправить' }}
      </button>
    </div>

    <p v-if="error" class="mt-2 text-sm text-rose-600">{{ error }}</p>
  </form>
</template>

<script setup lang="ts">
import { getErrorMessage } from '~/utils/error-message'

const props = defineProps<{
  onSubmit: (value: string) => Promise<void>
}>()

const content = ref('')
const loading = ref(false)
const error = ref('')

const handleSubmit = async () => {
  if (!content.value.trim()) {
    error.value = 'Введите комментарий'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await props.onSubmit(content.value.trim())
    content.value = ''
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Не удалось отправить комментарий')
  } finally {
    loading.value = false
  }
}
</script>
