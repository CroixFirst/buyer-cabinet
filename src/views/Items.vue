<script setup>
import { state, visibleItems, totals, lineSum } from '../lib/store.js'
import { fmtMoney, fmtNum } from '../lib/data.js'
</script>

<template>
  <div class="space-y-4">
    <div class="card p-4 rise flex flex-wrap items-center gap-3">
      <div class="flex-1 min-w-[220px]"><input v-model="state.search" class="input" placeholder="Поиск по позиции клиента, предложению или артикулу…" aria-label="Поиск позиций" /></div>
      <div class="text-[13px] text-mute">{{ totals.positions }} позиций · {{ fmtNum(totals.qty) }} ед.</div>
    </div>
    <div class="card p-4 bg-[#fff4e0] border-warn rise" style="animation-delay: 120ms">
      <div class="font-bold text-warn mb-1">Как читать список</div>
      <p class="text-[13px] leading-relaxed text-ink-700">Слева показано, что запросил клиент, справа — какой товар подобрала торговая компания. Позиция без предложения отмечена отдельно и не входит в итоговую сумму.</p>
    </div>
    <div class="card rise overflow-hidden" style="animation-delay: 160ms">
      <div class="overflow-x-auto">
        <table class="tbl w-full min-w-[980px] text-[13px]">
          <thead class="bg-kraft-50/60"><tr><th class="w-10">№</th><th class="text-left">Запрос клиента</th><th class="text-left">Подобрано</th><th class="text-right">Кол-во</th><th class="text-right">Цена</th><th class="text-right">Сумма</th><th class="text-left">Срок отгрузки</th></tr></thead>
          <tbody>
            <tr v-for="(it, index) in visibleItems" :key="it.id" :class="it.matchStatus === 'pending' ? 'bg-[#fffaf0]' : ''">
              <td class="text-center text-mute">{{ index + 1 }}</td>
              <td class="align-top"><div class="font-semibold leading-snug">{{ it.clientName }}</div><div class="text-[11px] text-mute mt-1">Исходная позиция заявки</div></td>
              <td class="align-top">
                <template v-if="it.matchStatus === 'pending'"><span class="badge tone-warn">Ожидает подбора</span><div class="text-[12px] text-mute mt-2">Предложение поставщика ещё не найдено</div></template>
                <template v-else><div class="font-semibold leading-snug">{{ it.supplierName }}</div><div class="text-[11px] text-mute mt-1">Артикул: <span class="font-mono">{{ it.sku }}</span></div></template>
              </td>
              <td class="text-right align-top tabular-nums">{{ fmtNum(it.qty) }} {{ it.unit }}</td>
              <td class="text-right align-top tabular-nums">{{ it.matchStatus === 'pending' ? '—' : fmtMoney(it.price) }}</td>
              <td class="text-right align-top font-bold tabular-nums">{{ it.matchStatus === 'pending' ? '—' : fmtMoney(lineSum(it)) }}</td>
              <td class="align-top text-[12px] text-mute">{{ it.shippingEta || 'Срок уточняется' }}</td>
            </tr>
            <tr v-if="!visibleItems.length"><td colspan="7" class="text-center py-10 text-mute">Ничего не найдено. Измените поисковый запрос.</td></tr>
          </tbody>
          <tfoot><tr class="bg-kraft-50/60 font-bold"><td></td><td colspan="3" class="text-[12px] uppercase tracking-wide text-mute">{{ totals.pending ? 'Итого по подобранным позициям' : 'Итого по заявке' }}</td><td></td><td class="text-right tabular-nums text-kraft-800 text-[15px]">{{ fmtMoney(totals.total) }}</td><td class="text-[12px] text-mute">{{ totals.pending ? `${totals.pending} ${totals.pending === 1 ? 'позиция' : 'позиции'} не включена в итог` : 'Все позиции учтены' }}</td></tr></tfoot>
        </table>
      </div>
    </div>
  </div>
</template>
