<script setup>
import { computed } from 'vue'
import { state, statusMeta, totals, CHAIN } from '../lib/store.js'
import { fmtMoney, fmtNum, STATUS } from '../lib/data.js'

const steps = computed(() => CHAIN.map((key, i) => ({ key, label: STATUS[key].label, done: i < CHAIN.indexOf(state.status), current: key === state.status })))
</script>

<template>
  <div class="space-y-5">
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="card p-5 rise"><div class="text-[12px] font-bold text-mute uppercase tracking-wide">Позиций в заявке</div><div class="text-2xl font-extrabold mt-2">{{ totals.positions }}</div></div>
      <div class="card p-5 rise" style="animation-delay: 70ms"><div class="text-[12px] font-bold text-mute uppercase tracking-wide">Подобрано</div><div class="text-2xl font-extrabold mt-2">{{ totals.matched }} из {{ totals.positions }}</div></div>
      <div class="card p-5 rise" style="animation-delay: 140ms"><div class="text-[12px] font-bold text-mute uppercase tracking-wide">Оценённая сумма</div><div class="text-2xl font-extrabold text-kraft-800 mt-2">{{ fmtMoney(totals.total) }}</div></div>
    </div>

    <div class="card p-5 sm:p-6 bg-[#fff4e0] border-warn rise" style="animation-delay: 180ms">
      <div class="text-[12px] uppercase tracking-widest font-bold text-warn mb-1">Что происходит с заявкой</div>
      <p v-if="totals.pending" class="text-[14px] leading-relaxed">Компания подобрала {{ totals.matched }} из {{ totals.positions }} позиций. {{ totals.pending }} {{ totals.pending === 1 ? 'позиция ожидает' : 'позиции ожидают' }} подбора, поэтому итог {{ fmtMoney(totals.total) }} рассчитан только по найденным предложениям и может измениться.</p>
      <p v-else class="text-[14px] leading-relaxed">Все {{ totals.positions }} позиций подобраны. Итоговая сумма {{ fmtMoney(totals.total) }} сформирована полностью.</p>
    </div>

    <div class="card rise overflow-hidden" style="animation-delay: 240ms">
      <div class="p-5 sm:p-6 border-b border-line flex flex-wrap items-center gap-3">
        <div class="flex-1 min-w-[220px]"><div class="text-[12px] uppercase tracking-widest font-bold text-mute">Текущий статус</div><div class="text-2xl font-extrabold mt-1">{{ statusMeta.label }}</div></div>
        <span class="badge" :class="'tone-' + statusMeta.tone">Заявка {{ state.order?.number }}</span>
      </div>
      <div class="p-5 sm:p-6 overflow-x-auto">
        <ol class="flex min-w-[760px]">
          <li v-for="(s, i) in steps" :key="s.key" class="flex-1 relative pr-3"><div class="flex items-center"><span class="w-4 h-4 rounded-full shrink-0 border-2 z-10" :class="s.done ? 'bg-kraft-600 border-kraft-600' : s.current ? 'bg-surface border-kraft-600 pulse-dot' : 'bg-surface border-line'"></span><span v-if="i < steps.length - 1" class="h-[2px] flex-1" :class="s.done ? 'bg-kraft-500' : 'bg-line'"></span></div><div class="mt-2 text-[12px] font-bold" :class="s.current ? 'text-kraft-800' : s.done ? 'text-ink-800' : 'text-mute'">{{ s.label }}</div></li>
        </ol>
      </div>
    </div>

    <div class="grid sm:grid-cols-3 gap-4 rise" style="animation-delay: 300ms">
      <button class="card p-5 text-left hover:border-kraft-400 transition-colors" @click="state.view = 'items'"><div class="text-[12px] uppercase tracking-wide font-bold text-mute">Товарные позиции</div><div class="font-bold mt-2">Проверить подбор →</div><div class="text-[12px] text-mute mt-1">Сравнить запрос и предложение поставщика</div></button>
      <button class="card p-5 text-left hover:border-kraft-400 transition-colors" @click="state.view = 'requisites'"><div class="text-[12px] uppercase tracking-wide font-bold text-mute">Ваши реквизиты</div><div class="font-bold mt-2">Проверить реквизиты →</div><div class="text-[12px] text-mute mt-1">Данные компании для счёта</div></button>
      <button class="card p-5 text-left hover:border-kraft-400 transition-colors" @click="state.view = 'invoice'"><div class="text-[12px] uppercase tracking-wide font-bold text-mute">Счёт на оплату</div><div class="font-bold mt-2">Скачать PDF →</div><div class="text-[12px] text-mute mt-1">Счёт по заявке {{ state.order?.number }}</div></button>
    </div>
  </div>
</template>
