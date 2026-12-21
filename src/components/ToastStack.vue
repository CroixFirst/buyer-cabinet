<script setup>
import { toasts, dismissToast } from '../lib/notifications.js'
</script>

<template>
  <div class="no-print fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[min(92vw,380px)]">
    <div v-for="toast in toasts" :key="toast.id" class="card toast-in px-4 py-3 flex items-center gap-3 border-l-4" :class="{ 'border-l-ok': toast.tone === 'ok', 'border-l-danger': toast.tone === 'danger', 'border-l-warn': toast.tone === 'warn', 'border-l-tape': ['info', 'kraft', 'mute'].includes(toast.tone) }"><span class="text-[13px] font-medium flex-1">{{ toast.msg }}</span><button class="text-mute hover:text-ink-900 text-lg leading-none px-1" aria-label="Закрыть" @click="dismissToast(toast.id)">×</button></div>
  </div>
</template>
