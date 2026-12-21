<script setup>
import { state, copyText, downloadRequisites } from '../lib/store.js'

const rows = () => [
  ['Наименование', state.buyer?.name],
  ['ИНН', state.buyer?.inn],
  ['КПП', state.buyer?.kpp],
  ['Адрес', state.buyer?.address],
  ['Email', state.buyer?.email || 'buyer@example.com'],
]
function copyAll() { copyText(rows().map(([label, value]) => `${label}: ${value}`).join('\n'), 'Реквизиты плательщика') }
</script>

<template>
  <div class="space-y-5">
    <div class="card rise overflow-hidden">
      <div class="px-5 py-4 border-b border-line bg-kraft-50 flex items-center gap-3">
        <div class="flex-1"><div class="text-[11px] uppercase tracking-widest font-bold text-mute">Плательщик</div><div class="font-extrabold tracking-tight">{{ state.buyer?.name }}</div></div>
        <button class="btn btn-ghost btn-sm" @click="copyAll">Копировать всё</button>
      </div>
      <ul class="divide-y divide-line">
        <li v-for="([label, value]) in rows()" :key="label" class="px-5 py-3 flex items-center gap-3 group">
          <span class="text-[12px] text-mute w-[130px] shrink-0">{{ label }}</span>
          <span class="text-[13px] font-medium flex-1 break-words tabular-nums">{{ value || '—' }}</span>
          <button class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-mute hover:text-kraft-700" title="Скопировать" @click="copyText(value || '—', label)">⧉</button>
        </li>
      </ul>
    </div>
    <div class="card p-5 rise flex flex-wrap items-center gap-3" style="animation-delay: 120ms">
      <p class="text-[13px] text-mute flex-1 min-w-[220px]">Реквизиты плательщика из заявки.</p>
      <button class="btn btn-primary" @click="downloadRequisites">Скачать реквизиты (.txt)</button>
    </div>
  </div>
</template>
