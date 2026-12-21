<script setup>
import { state } from '../lib/store.js'
import { NAVIGATION } from '../config/navigation.js'
</script>

<template>
  <aside class="no-print hidden lg:flex w-[264px] shrink-0 flex-col sticky top-0 h-screen bg-ink-900 text-paper border-r border-ink-700">
    <div class="px-5 pt-6 pb-5 border-b border-ink-700">
      <div class="flex items-center gap-3">
        <span class="grid place-items-center w-10 h-10 rounded-xl bg-kraft-600 shadow-lg shadow-kraft-900/40"><svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="#fffcf6" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/></svg></span>
        <div><div class="font-extrabold tracking-tight text-[15px] leading-tight">Кабинет покупателя</div><div class="text-[12px] text-kraft-300">Учебный покупатель</div></div>
      </div>
    </div>
    <nav class="flex-1 px-3 py-4 space-y-1">
      <button v-for="item in NAVIGATION" :key="item.key" class="nav-item" :class="{ 'nav-item-active': state.view === item.key }" @click="state.view = item.key"><svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="item.icon"></svg>{{ item.label }}</button>
    </nav>
  </aside>
</template>
