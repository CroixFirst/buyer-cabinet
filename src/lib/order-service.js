import { normalizeItems, normalizeOrder, parseCSV } from './data.js'

const BASE = import.meta.env.BASE_URL || './'

async function getJson(path) {
  const response = await fetch(BASE + path)
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response.json()
}

async function getText(path) {
  const response = await fetch(BASE + path)
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response.text()
}

export async function loadOrderData() {
  const [rawOrder, rawItems] = await Promise.all([getJson('data/order.json'), getText('data/items.csv')])
  const normalized = normalizeOrder(rawOrder)
  const items = normalizeItems(parseCSV(rawItems))
  const matched = items.filter((item) => item.matchStatus === 'matched').length
  const pending = items.filter((item) => item.matchStatus === 'pending').length
  const totalKopecks = items.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0)

  // CSV является источником истины для позиций. Поля processedCount,
  // totalCount и totalKopecks из JSON оставляем только как исходные справочные
  // значения и не используем для отображения.
  normalized.order.processedCount = matched
  normalized.order.totalCount = items.length
  normalized.order.totalKopecks = totalKopecks
  normalized.order.status = pending > 0
    ? 'partially_matched'
    : (rawOrder.paymentStatus === 'unpaid' ? 'awaiting_payment' : 'paid')
  return {
    ...normalized,
    items,
    pdfAvailable: await getText('data/invoice-demo.pdf').then(() => true).catch(() => false),
  }
}
