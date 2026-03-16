<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold tracking-tight">Профиль</h1>
      <NuxtLink to="/" class="text-sm font-medium text-slate-700 underline">Назад</NuxtLink>
    </div>

    <form class="vc-card space-y-5 p-6" @submit.prevent="handleSubmit">
      <div class="flex items-center gap-4">
        <img
          v-if="previewAvatarUrl"
          :src="previewAvatarUrl"
          alt="Аватар пользователя"
          class="h-16 w-16 rounded-full border border-slate-200 object-cover"
        />
        <div
          v-else
          class="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-lg font-bold text-slate-700"
        >
          {{ initials }}
        </div>
        <div>
          <p class="text-sm font-semibold text-slate-900">{{ user?.email }}</p>
          <p class="text-xs text-slate-500">Здесь можно изменить имя и аватар</p>
        </div>
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-slate-700" for="name">Имя</label>
        <input id="name" v-model="name" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
      </div>

      <div class="space-y-2">
        <label class="mb-1 block text-sm font-medium text-slate-700">Аватар</label>
        <input
          ref="avatarInputRef"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          class="sr-only"
          :disabled="uploadLoading"
          @change="handleAvatarUpload"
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
        <button
          v-if="avatarUrl"
          type="button"
          class="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 transition hover:bg-slate-100"
          @click="removeAvatar"
        >
          Удалить аватар
        </button>
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      <p v-if="successMessage" class="text-sm text-emerald-700">{{ successMessage }}</p>

      <button
        type="submit"
        class="rounded-xl bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="loading || uploadLoading"
      >
        {{ loading ? 'Сохранение...' : 'Сохранить изменения' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { getErrorMessage } from '~/utils/error-message'
import { toDisplayImageUrl } from '~/utils/image-url'

definePageMeta({
  middleware: ['auth']
})

useHead({
  title: 'Профиль'
})

const { user, updateProfile } = useAuth()

const name = ref(user.value?.name || '')
const avatarUrl = ref(user.value?.avatarUrl || '')
const uploadLoading = ref(false)
const loading = ref(false)
const error = ref('')
const successMessage = ref('')
const avatarInputRef = ref<HTMLInputElement | null>(null)
const selectedFileName = ref('')

const previewAvatarUrl = computed(() => toDisplayImageUrl(avatarUrl.value))
const initials = computed(() =>
  (name.value || user.value?.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'
)

const openFileDialog = () => {
  avatarInputRef.value?.click()
}

const removeAvatar = () => {
  avatarUrl.value = ''
  selectedFileName.value = ''
  if (avatarInputRef.value) {
    avatarInputRef.value.value = ''
  }
}

const handleAvatarUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  selectedFileName.value = file.name
  uploadLoading.value = true
  error.value = ''
  successMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await $fetch<{ url: string }>('/api/uploads/image', {
      method: 'POST',
      body: formData
    })

    avatarUrl.value = response.url
  } catch (err: unknown) {
    selectedFileName.value = ''
    error.value = getErrorMessage(err, 'Не удалось загрузить аватар')
  } finally {
    uploadLoading.value = false
    input.value = ''
  }
}

const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  successMessage.value = ''

  try {
    await updateProfile({
      name: name.value,
      avatarUrl: avatarUrl.value || null
    })
    successMessage.value = 'Профиль успешно обновлен'
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Не удалось сохранить профиль')
  } finally {
    loading.value = false
  }
}
</script>
