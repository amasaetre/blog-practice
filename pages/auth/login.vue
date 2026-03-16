<template>
  <div class="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 class="mb-4 text-2xl font-semibold tracking-tight">Вход</h1>

    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label class="mb-1 block text-sm font-medium text-slate-700" for="email">Электронная почта</label>
        <input id="email" v-model="email" type="email" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-slate-700" for="password">Пароль</label>
        <input id="password" v-model="password" type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button class="w-full rounded-xl bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500" type="submit" :disabled="loading">
        {{ loading ? 'Выполняем вход...' : 'Войти' }}
      </button>
    </form>

    <p class="mt-4 text-sm text-slate-600">
      Нет аккаунта?
      <NuxtLink to="/auth/register" class="font-medium text-slate-900 underline">Зарегистрироваться</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { getErrorMessage } from '~/utils/error-message'

useHead({
  title: 'Вход'
})

definePageMeta({
  layout: 'auth'
})

const router = useRouter()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  try {
    const user = await login({
      email: email.value,
      password: password.value
    })
    if (user?.role === 'admin') {
      await router.push('/admin/articles')
      return
    }
    await router.push('/')
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Не удалось выполнить вход')
  } finally {
    loading.value = false
  }
}
</script>
