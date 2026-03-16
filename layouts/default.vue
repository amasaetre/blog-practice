<template>
  <div class="min-h-screen">
    <header class="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur">
      <div class="mx-auto hidden h-16 max-w-[1320px] items-center gap-6 px-4 md:px-6 xl:grid xl:grid-cols-[250px_minmax(0,1fr)_310px]">
        <div class="flex items-center">
          <NuxtLink to="/" class="inline-flex flex-col rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1.5 transition hover:border-slate-300">
            <span class="text-lg font-extrabold leading-tight tracking-tight text-slate-900">Blog</span>
            <span class="text-[11px] font-medium leading-tight text-slate-500">Технологии и идеи</span>
          </NuxtLink>
        </div>

        <div class="flex items-center">
          <form v-if="isHomeRoute" class="flex w-full items-center gap-2" @submit.prevent="applyHomeSearch">
            <div class="relative w-full">
              <input
                v-model="searchDraft"
                type="text"
                placeholder="Поиск по статьям..."
                class="h-10 w-full rounded-full border border-slate-300 bg-white pl-4 pr-11 text-sm text-slate-800 outline-none transition focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)]"
              />
              <button
                type="submit"
                class="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-teal-600 text-white transition hover:bg-teal-500"
                aria-label="Найти"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition hover:bg-slate-100"
              :title="sort === 'newest' ? 'Сортировка по времени: сначала новые' : 'Сортировка по времени: сначала старые'"
              @click="toggleHomeSort"
            >
              <svg v-if="sort === 'newest'" viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M12 4v16" />
                <path d="M7 9l5-5 5 5" />
              </svg>
              <svg v-else viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M12 4v16" />
                <path d="M7 15l5 5 5-5" />
              </svg>
            </button>
          </form>
        </div>

        <nav class="flex items-center justify-end gap-2 text-sm md:gap-3">
          <template v-if="user">
            <NuxtLink
              v-if="user.role === 'admin'"
              to="/admin/articles"
              class="rounded-full px-3 py-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Админка
            </NuxtLink>
            <NuxtLink to="/articles/create" class="rounded-full border border-slate-300 px-4 py-2 text-slate-700 transition hover:bg-slate-100">
              Написать
            </NuxtLink>

            <div ref="userMenuRef" class="relative">
              <button
                type="button"
                class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                aria-label="Открыть меню профиля"
                @click="isUserMenuOpen = !isUserMenuOpen"
              >
                <img v-if="userAvatarUrl" :src="userAvatarUrl" alt="Аватар пользователя" class="h-full w-full rounded-full object-cover" />
                <span v-else>{{ userInitials }}</span>
              </button>

              <div
                v-if="isUserMenuOpen"
                class="absolute right-0 top-12 z-50 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
              >
                <p class="px-3 py-2 text-sm font-semibold text-slate-900">{{ user.name }}</p>
                <NuxtLink
                  to="/profile"
                  class="block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                  @click="isUserMenuOpen = false"
                >
                  Профиль
                </NuxtLink>
                <button
                  class="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  @click="handleLogout"
                >
                  Выйти
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <NuxtLink to="/auth/login" class="rounded-full px-3 py-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900">
              Войти
            </NuxtLink>
            <NuxtLink to="/auth/register" class="rounded-full bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500">
              Регистрация
            </NuxtLink>
          </template>
        </nav>
      </div>

      <div class="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 px-4 md:px-6 xl:hidden">
        <div class="flex items-center">
          <NuxtLink
            to="/"
            class="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-lg font-extrabold tracking-tight text-slate-900 transition hover:border-slate-300"
          >
            sfera.blog
          </NuxtLink>
        </div>

        <nav class="flex items-center gap-2 text-sm md:gap-3">
          <template v-if="user">
            <NuxtLink
              to="/profile"
              class="rounded-full border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100"
            >
              Профиль
            </NuxtLink>
            <NuxtLink
              to="/articles/create"
              class="rounded-full border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100"
            >
              Написать
            </NuxtLink>
            <button
              class="rounded-full border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100"
              type="button"
              @click="handleLogout"
            >
              Выйти
            </button>
          </template>

          <template v-else>
            <NuxtLink to="/auth/login" class="rounded-full px-3 py-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900">
              Войти
            </NuxtLink>
            <NuxtLink to="/auth/register" class="rounded-full bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500">
              Регистрация
            </NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-[1320px] px-4 py-6 md:px-6 md:py-8">
      <div class="grid gap-6 xl:grid-cols-[250px_minmax(0,1fr)_310px]">
        <aside class="hidden xl:block">
          <div class="sticky top-[97px] space-y-4">
            <nav class="vc-card p-3">
              <button
                v-for="item in feedMenu"
                :key="item.label"
                type="button"
                class="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition last:mb-0"
                :class="
                  isHomeRoute && activeFeed === item.feed
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                "
                @click="selectFeed(item.feed)"
              >
                <span class="inline-flex h-4 w-4 items-center justify-center text-slate-500">
                  <svg v-if="item.feed === 'popular'" viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d="M12 2c1 3-1 4-1 6 0 2 1.5 3 3 3 2.5 0 4-2 4-4 0-3-2-5-2-5s5 2 5 9a9 9 0 0 1-18 0c0-4 2-7 5-9 0 0-.5 1-.5 2A3.5 3.5 0 0 0 12 7" />
                  </svg>
                  <svg v-else-if="item.feed === 'fresh'" viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" class="h-4 w-4 [stroke-width:2]" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5v-13A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </span>
                <span>{{ item.label }}</span>
              </button>
            </nav>

            <section class="vc-card p-4">
              <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Темы</h2>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="rounded-full px-3 py-1.5 text-sm font-medium transition"
                  :class="isHomeRoute && !activeTag ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
                  @click="selectTag('')"
                >
                  Все
                </button>
                <button
                  v-for="topic in allTags"
                  :key="topic.id"
                  type="button"
                  class="rounded-full px-3 py-1.5 text-sm font-medium transition"
                  :class="isHomeRoute && activeTag === topic.slug ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
                  @click="selectTag(topic.slug)"
                >
                  {{ topic.name }}
                </button>
              </div>
            </section>
          </div>
        </aside>

        <section>
          <slot />
        </section>

        <aside class="hidden xl:block">
          <div class="sticky top-[97px] space-y-4">
            <section class="vc-card p-4">
              <h2 class="mb-3 text-lg font-bold tracking-tight text-slate-900">Топ блогов</h2>
              <div class="space-y-3">
                <div v-for="blog in topBlogs" :key="blog.id" class="flex items-center gap-3">
                  <img v-if="blog.avatarUrl" :src="toDisplayImageUrl(blog.avatarUrl)" alt="Аватар автора" class="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover" />
                  <div v-else class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {{ getInitials(blog.name) }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{{ blog.name }}</p>
                    <p class="text-xs text-slate-500">{{ blog.articlesCount }} {{ pluralizePosts(blog.articlesCount) }}</p>
                  </div>
                </div>
              </div>
            </section>

            <section class="vc-card bg-gradient-to-br from-white to-slate-50 p-4">
              <h2 class="text-lg font-bold tracking-tight text-slate-900">Что нового</h2>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">
                Публикуйте статьи, собирайте обратную связь и стройте личный медиа-бренд.
              </p>
              <NuxtLink
                to="/articles/create"
                class="mt-4 inline-flex rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-500"
              >
                Написать статью
              </NuxtLink>
            </section>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { toDisplayImageUrl } from '~/utils/image-url'

useHead({
  titleTemplate: (titleChunk) => (titleChunk ? `${titleChunk} · Blog` : 'Blog · Технологии и идеи'),
  title: 'Blog · Технологии и идеи'
})

const route = useRoute()
const router = useRouter()
const { user, fetchMe, logout } = useAuth()
const { searchDraft, sort, feed, tag, applySearch, setSort, setFeed, setTag } = useHomeFeedState()
const isHomeRoute = computed(() => route.path === '/')
const isUserMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)
const userInitials = computed(() =>
  (user.value?.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'
)
const userAvatarUrl = computed(() => toDisplayImageUrl(user.value?.avatarUrl))
const activeFeed = computed(() => feed.value)
const activeTag = computed(() => tag.value)

const feedMenu = computed(() => [
  { label: 'Популярные', feed: 'popular' as const },
  { label: 'Свежие', feed: 'fresh' as const },
  { label: 'Мои статьи', feed: 'mine' as const }
])

const { list: listTags } = useTags()
const { data: tagsData } = await useAsyncData('layout:tags:list', () => listTags())
const allTags = computed(() => tagsData.value?.tags || [])
const { data: topUsersData } = await useAsyncData(
  'layout:users:top',
  () =>
    $fetch<{ users: Array<{ id: number; name: string; avatarUrl?: string | null; articlesCount: number; commentsCount: number }> }>(
      '/api/users/top'
    )
)
const topBlogs = computed(() => topUsersData.value?.users || [])

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'А'

const pluralizePosts = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'пост'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'поста'
  return 'постов'
}

await callOnce('auth:me', async () => {
  await fetchMe()
})

const applyHomeSearch = async () => {
  if (!isHomeRoute.value) return
  applySearch()
}

const toggleHomeSort = async () => {
  if (!isHomeRoute.value) return
  setSort(sort.value === 'newest' ? 'oldest' : 'newest')
}

const selectFeed = async (nextFeed: 'fresh' | 'popular' | 'mine') => {
  if (!user.value && nextFeed === 'mine') {
    await router.push('/auth/login')
    return
  }
  if (!isHomeRoute.value) {
    await router.push('/')
  }
  setFeed(nextFeed)
}

const selectTag = async (nextTag: string) => {
  if (!isHomeRoute.value) {
    await router.push('/')
  }
  setTag(nextTag)
}

const closeUserMenuOnOutsideClick = (event: MouseEvent) => {
  if (!isUserMenuOpen.value) return
  const menu = userMenuRef.value
  if (menu && !menu.contains(event.target as Node)) {
    isUserMenuOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeUserMenuOnOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeUserMenuOnOutsideClick)
})

watch(
  () => route.fullPath,
  () => {
    isUserMenuOpen.value = false
  }
)

const handleLogout = async () => {
  await logout()
  isUserMenuOpen.value = false
  await router.push('/')
}
</script>
