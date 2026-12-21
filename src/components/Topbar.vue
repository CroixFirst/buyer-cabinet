<script setup>
import { state, statusMeta } from '../lib/store.js'
import { NAVIGATION } from '../config/navigation.js'
</script>

<template>
  <header class="no-print sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 flex-wrap">
      <span class="lg:hidden grid place-items-center w-9 h-9 rounded-lg bg-kraft-600 shrink-0"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="#fffcf6" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/></svg></span>
      <div class="min-w-0"><div class="font-extrabold tracking-tight text-[15px] truncate">Заявка {{ state.order?.number || '…' }}</div></div>
      <span class="badge" :class="'tone-' + statusMeta.tone"><span v-if="state.status === 'awaiting_payment'" class="w-2 h-2 rounded-full bg-warn pulse-dot"></span>{{ statusMeta.label }}</span>
    </div>
    <nav class="lg:hidden max-w-[1200px] mx-auto px-4 pb-3 flex gap-2 overflow-x-auto"><button v-for="item in NAVIGATION" :key="item.key" class="chip" :class="{ 'chip-active': state.view === item.key }" @click="state.view = item.key">{{ item.label }}</button></nav>
  </header>
</template>
