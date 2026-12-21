import { computed } from 'vue'
import { lineSum } from './data.js'

export function createTotals(items) {
  const total = items.reduce((sum, item) => sum + lineSum(item), 0)
  return {
    positions: items.length,
    matched: items.filter((item) => item.matchStatus !== 'pending').length,
    pending: items.filter((item) => item.matchStatus === 'pending').length,
    qty: items.reduce((sum, item) => sum + item.qty, 0),
    total,
  }
}

export function totalsFor(items) {
  return computed(() => createTotals(items.value || items))
}
