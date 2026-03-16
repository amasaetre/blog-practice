<template>
  <form class="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" @submit.prevent="submit">
    <div>
      <label class="mb-1 block text-sm font-medium text-slate-700" for="title">Заголовок</label>
      <input id="title" v-model="form.title" class="w-full rounded-lg border border-slate-300 px-3 py-2" type="text" />
    </div>

    <div>
      <label class="mb-1 block text-sm font-medium text-slate-700" for="excerpt">Краткое описание</label>
      <textarea id="excerpt" v-model="form.excerpt" rows="3" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>

    <div>
      <label class="mb-1 block text-sm font-medium text-slate-700" for="content">Текст статьи</label>
      <textarea id="content" v-model="form.content" rows="10" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>

    <div class="space-y-2">
      <label class="mb-1 block text-sm font-medium text-slate-700">Обложка статьи</label>
      <input
        ref="imageInputRef"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        class="sr-only"
        :disabled="uploadLoading"
        @change="handleImageUpload"
      />
      <div class="rounded-xl border border-slate-300 bg-slate-50 p-3">
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="uploadLoading"
            @click="openFileDialog"
          >
            {{ uploadLoading ? 'Загрузка...' : 'Выбрать файл' }}
          </button>
          <span class="text-sm text-slate-600">{{ selectedFileName || 'Файл не выбран' }}</span>
        </div>
        <p class="mt-2 text-xs text-slate-500">Поддерживаются JPG, PNG, WEBP до 10 МБ.</p>
      </div>

      <div v-if="previewImageUrl" class="space-y-2">
        <img :src="previewImageUrl" alt="Обложка статьи" class="max-h-48 rounded-lg border border-slate-200 object-cover" />
        <button
          type="button"
          class="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 transition hover:bg-slate-100"
          @click="removeImage"
        >
          Удалить изображение
        </button>
      </div>
    </div>

    <div>
      <p class="mb-2 text-sm font-medium text-slate-700">Теги</p>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="tag in tags"
          :key="tag.id"
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-3 py-1 text-sm"
        >
          <input v-model="form.tagIds" type="checkbox" :value="tag.id" />
          <span>{{ tag.name }}</span>
        </label>
      </div>
    </div>

    <label v-if="allowPublishToggle" class="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
      <input v-model="form.isPublished" type="checkbox" />
      Опубликовать сразу
    </label>

    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <button
      type="submit"
      class="rounded-xl bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
      :disabled="loading"
    >
      {{ loading ? 'Сохранение...' : submitLabel }}
    </button>
  </form>
</template>

<script setup lang="ts">
import type { Tag } from '~/types/models'
import { getErrorMessage } from '~/utils/error-message'
import { toDisplayImageUrl } from '~/utils/image-url'

interface ArticleFormValue {
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  tagIds: number[]
  isPublished: boolean
}

const props = withDefaults(
  defineProps<{
    tags: Tag[]
    initialValue?: ArticleFormValue
    submitLabel?: string
    allowPublishToggle?: boolean
    onSubmit: (value: ArticleFormValue) => Promise<void>
  }>(),
  {
    submitLabel: 'Сохранить статью',
    allowPublishToggle: true
  }
)

const form = reactive<ArticleFormValue>({
  title: props.initialValue?.title || '',
  excerpt: props.initialValue?.excerpt || '',
  content: props.initialValue?.content || '',
  imageUrl: props.initialValue?.imageUrl || '',
  tagIds: props.initialValue?.tagIds || [],
  isPublished: props.initialValue?.isPublished || false
})

const loading = ref(false)
const error = ref('')
const uploadLoading = ref(false)
const imageInputRef = ref<HTMLInputElement | null>(null)
const selectedFileName = ref('')
const previewImageUrl = computed(() => toDisplayImageUrl(form.imageUrl))

const openFileDialog = () => {
  imageInputRef.value?.click()
}

const removeImage = () => {
  form.imageUrl = ''
  selectedFileName.value = ''
  if (imageInputRef.value) {
    imageInputRef.value.value = ''
  }
}

const handleImageUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  selectedFileName.value = file.name
  uploadLoading.value = true
  error.value = ''
  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await $fetch<{ url: string }>('/api/uploads/image', {
      method: 'POST',
      body: formData
    })

    form.imageUrl = response.url
  } catch (err: unknown) {
    selectedFileName.value = ''
    error.value = getErrorMessage(err, 'Не удалось загрузить изображение')
  } finally {
    uploadLoading.value = false
    input.value = ''
  }
}

const submit = async () => {
  loading.value = true
  error.value = ''

  try {
    await props.onSubmit({
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      imageUrl: form.imageUrl,
      tagIds: [...form.tagIds],
      isPublished: form.isPublished
    })
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Не удалось сохранить статью')
  } finally {
    loading.value = false
  }
}
</script>
