<template>
  <div class="min-h-screen">
    <header class="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 md:px-6">
        <NuxtLink to="/" class="inline-flex flex-col rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1.5 transition hover:border-slate-300">
          <span class="text-lg font-extrabold leading-tight tracking-tight text-slate-900">Blog</span>
          <span class="text-[11px] font-medium leading-tight text-slate-500">Технологии и идеи</span>
        </NuxtLink>

        <nav class="flex items-center gap-2 text-sm md:gap-3">
          <NuxtLink to="/auth/login" class="rounded-full px-3 py-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900">
            Войти
          </NuxtLink>
          <NuxtLink to="/auth/register" class="rounded-full bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-500">
            Регистрация
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="mx-auto flex min-h-[calc(100vh-64px)] w-full max-w-[1320px] items-center justify-center px-4 py-8 md:px-6">
      <section class="w-full max-w-md">
        <slot />
      </section>
    </main>
  </div>
</template>
