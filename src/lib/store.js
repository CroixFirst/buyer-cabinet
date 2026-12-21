import { reactive, computed } from 'vue'
import { STATUS, CHAIN, lineSum } from './data.js'
import { createTotals } from './calculations.js'
import { loadOrderData } from './order-service.js'
import { toasts, toast, dismissToast } from './notifications.js'

export const state = reactive({
  ready: false,
  error: null,
  view: 'overview',
  order: null,
  buyer: null,
  items: [],
  status: 'received',
  search: '',
  pdfAvailable: false,
  toasts,
})

export const statusMeta = computed(() => STATUS[state.status] || STATUS.received)
export const chainIndex = computed(() => CHAIN.indexOf(state.status))
export const visibleItems = computed(() => {
  const query = state.search.trim().toLowerCase()
  if (!query) return state.items
  return state.items.filter((item) => [item.clientName, item.supplierName, item.sku].some((value) => String(value || '').toLowerCase().includes(query)))
})
export const totals = computed(() => createTotals(state.items))

export async function init() {
  state.error = null
  state.ready = false
  try {
    const data = await loadOrderData()
    state.order = data.order
    state.buyer = data.buyer
    state.items = data.items
    state.status = data.order.status
    state.pdfAvailable = data.pdfAvailable
    state.ready = true
  } catch (error) {
    state.error = String(error.message || error)
  }
}

export function copyText(text, label = 'Значение') {
  const value = String(text ?? '')
  const fallback = () => {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    textarea.remove()
  }
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(value).catch(fallback)
  else fallback()
  toast(`${label} скопировано`, 'ok')
}

export function downloadRequisites() {
  const buyer = state.buyer || {}
  const lines = [buyer.name, `ИНН ${buyer.inn} / КПП ${buyer.kpp}`, buyer.address, `Email: ${buyer.email || '—'}`]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'requisites-buyer.txt'
  link.click()
  URL.revokeObjectURL(link.href)
  toast('Реквизиты скачаны (.txt)', 'ok')
}

export { lineSum, toast, dismissToast, STATUS, CHAIN }
