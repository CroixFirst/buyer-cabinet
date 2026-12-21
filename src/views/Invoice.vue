<script setup>
import { state, totals } from '../lib/store.js'
import { fmtMoney, fmtNum } from '../lib/data.js'

const BASE = import.meta.env.BASE_URL || './'
</script>

<template>
  <div class="space-y-5">
    <div class="card p-5 sm:p-6 rise">
      <div class="flex flex-wrap items-start gap-4">
        <div class="flex-1 min-w-[240px]">
          <div class="text-[11px] uppercase tracking-widest font-bold text-mute">Документ по заявке</div>
          <h2 class="text-2xl font-extrabold tracking-tight mt-1">Счёт {{ state.order?.number }}</h2>
          <p class="text-[13px] text-mute mt-2">PDF-счёт по текущей заявке.</p>
        </div>
        <a v-if="state.pdfAvailable" class="btn btn-primary" :href="BASE + 'data/invoice-demo.pdf'" download="invoice-demo-853933.pdf">Скачать PDF-счёт</a>
      </div>
    </div>

    <div class="grid sm:grid-cols-3 gap-4 rise" style="animation-delay: 100ms">
      <div class="card p-4"><div class="text-[11px] uppercase tracking-wide font-bold text-mute">Позиций в заявке</div><div class="text-xl font-extrabold mt-1">{{ totals.positions }}</div></div>
      <div class="card p-4"><div class="text-[11px] uppercase tracking-wide font-bold text-mute">Подобрано</div><div class="text-xl font-extrabold mt-1">{{ state.order?.processedCount || '—' }} из {{ state.order?.totalCount || totals.positions }}</div></div>
      <div class="card p-4"><div class="text-[11px] uppercase tracking-wide font-bold text-mute">Итог по подобранным</div><div class="text-xl font-extrabold text-kraft-800 mt-1">{{ fmtMoney(totals.total) }}</div></div>
    </div>

    <div class="card p-5 rise" style="animation-delay: 160ms">
      <h3 class="font-bold mb-2">Что входит в счёт</h3>
      <p v-if="totals.pending" class="text-[13px] text-mute leading-relaxed">В сумму включены {{ totals.matched }} {{ totals.matched === 1 ? 'позиция' : totals.matched < 5 ? 'позиции' : 'позиций' }}, по которым найдено предложение поставщика. {{ totals.pending }} {{ totals.pending === 1 ? 'позиция ожидает' : 'позиции ожидают' }} подбора и пока не включена в итог. Количество товаров: {{ fmtNum(totals.qty) }} ед.</p>
      <p v-else class="text-[13px] text-mute leading-relaxed">В сумму включены все {{ totals.positions }} позиций заявки. Количество товаров: {{ fmtNum(totals.qty) }} ед.</p>
    </div>
  </div>
</template>
