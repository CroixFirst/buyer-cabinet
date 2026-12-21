// Слой данных: загрузка, парсинг CSV, нормализация полей, форматирование, статусы.
// При подмене реальных файлов из ZIP правки нужны только здесь (кандидаты имён колонок).

export const STATUS = {
  received:          { label: 'Заявка получена',          tone: 'info' },
  matching:          { label: 'Подбор товаров',           tone: 'info' },
  partially_matched: { label: 'Подбор выполнен частично', tone: 'warn' },
  matched:            { label: 'Все позиции подобраны',    tone: 'ok' },
  awaiting_payment:  { label: 'Ожидает оплаты',            tone: 'warn' },
  paid:              { label: 'Оплачена',                  tone: 'ok' },
  shipped:           { label: 'Отгружена',                 tone: 'info' },
}
export const CHAIN = ['received', 'matching', 'partially_matched', 'matched', 'awaiting_payment', 'paid', 'shipped']
export const CHART_HUES = ['#d97f16', '#2456d6', '#66a80f', '#c2255c', '#0c8599', '#7048e8']

const moneyFmt = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 })
const numFmt = new Intl.NumberFormat('ru-RU')
export const fmtMoney = (n) => moneyFmt.format(Number(n) || 0)
export const fmtNum = (n) => numFmt.format(Number(n) || 0)

export function fmtDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso)
  return isNaN(d) ? '—' : d.toLocaleDateString('ru-RU')
}
export function fmtDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return isNaN(d) ? '—' : d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
export function toNum(v) {
  if (typeof v === 'number') return v
  const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.'))
  return isNaN(n) ? 0 : n
}

// CSV: автоопределение разделителя (, или ;), кавычки и удвоенные кавычки, CRLF, BOM.
export function parseCSV(text) {
  const clean = text.replace(/^\uFEFF/, '')
  const firstLine = clean.slice(0, clean.indexOf('\n') === -1 ? clean.length : clean.indexOf('\n'))
  const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ','
  const rows = []
  let row = [], cell = '', inQ = false
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i]
    if (inQ) {
      if (c === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i++ } else inQ = false
      } else cell += c
    } else if (c === '"') inQ = true
    else if (c === delim) { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x.trim() !== '')) rows.push(row)
  if (!rows.length) return []
  const head = rows[0].map((h) => h.trim().toLowerCase())
  return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])))
}

const pick = (obj, keys, fallback = '') => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== '') return obj[k]
  return fallback
}

export function normalizeItems(rawRows) {
  return rawRows.map((r, i) => ({
    id: String(pick(r, ['id'], i + 1)),
    clientName: String(pick(r, ['clientname', 'client_name'], 'Позиция ' + (i + 1))),
    supplierName: String(pick(r, ['suppliername', 'supplier_name'], '')),
    sku: String(pick(r, ['suppliersku', 'sku', 'артикул', 'код', 'article'], '')),
    unit: String(pick(r, ['unit', 'ед', 'ед.изм', 'единица'], 'шт')),
    qty: Math.max(1, Math.round(toNum(pick(r, ['quantity', 'qty', 'количество', 'кол-во', 'кол'], 1)))),
    price: toNum(pick(r, ['unitpricekopecks', 'price', 'цена', 'цена с ндс', 'стоимость'], 0)) / (r.unitpricekopecks !== undefined ? 100 : 1),
    lineTotal: toNum(pick(r, ['linetotalkopecks'], 0)) / 100,
    shippingEta: String(pick(r, ['shippingeta'], '')),
    matchStatus: String(pick(r, ['status'], 'matched')),
  }))
}

export function normalizeOrder(j) {
  const payer = (p = {}) => ({
    name: p.name || p.company || '—',
    inn: p.inn || p.ИНН || '—',
    kpp: p.kpp || p.КПП || '—',
    email: p.email || '',
    address: p.address || p.адрес || '—',
  })
  return {
    order: {
      number: j.order?.number || j.number || 'ЗК-000000',
      date: j.order?.date || j.date || '',
      status: STATUS[j.order?.status] ? j.order.status : (j.processedCount < j.totalCount ? 'partially_matched' : (j.paymentStatus === 'unpaid' ? 'awaiting_payment' : 'paid')),
      processedCount: j.processedCount,
      totalCount: j.totalCount,
    },
    buyer: payer(j.buyer || j.payer),
  }
}

export const lineSum = (it) => it.matchStatus === 'pending' ? 0 : (it.lineTotal || it.qty * it.price)
// Сумма прописью (рубли + копейки), женский род для тысяч.
const U_M = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять']
const U_F = ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять']
const TEENS = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать']
const TENS = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто']
const HUND = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот']
const plural = (n, f) => {
  const a = Math.abs(n) % 100, b = a % 10
  if (a > 10 && a < 20) return f[2]
  if (b > 1 && b < 5) return f[1]
  if (b === 1) return f[0]
  return f[2]
}
function triplet(n, fem) {
  const out = []
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), u = n % 10
  if (h) out.push(HUND[h])
  if (t === 1) out.push(TEENS[u])
  else {
    if (t) out.push(TENS[t])
    if (u) out.push((fem ? U_F : U_M)[u])
  }
  return out
}
export function moneyWords(total) {
  const kopTotal = Math.round((Number(total) || 0) * 100)
  const rub = Math.floor(kopTotal / 100), kop = kopTotal % 100
  const groups = [
    { div: 1, fem: false, forms: ['рубль', 'рубля', 'рублей'] },
    { div: 1000, fem: true, forms: ['тысяча', 'тысячи', 'тысяч'] },
    { div: 1000000, fem: false, forms: ['миллион', 'миллиона', 'миллионов'] },
    { div: 1000000000, fem: false, forms: ['миллиард', 'миллиарда', 'миллиардов'] },
  ]
  const parts = []
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i]
    const n = Math.floor(rub / g.div) % 1000
    if (!n) continue
    parts.push(...triplet(n, g.fem), plural(n, g.forms))
  }
  if (!parts.length) parts.push('ноль', 'рублей')
  const s = parts.join(' ') + ' ' + String(kop).padStart(2, '0') + ' ' + plural(kop, ['копейка', 'копейки', 'копеек'])
  return s.charAt(0).toUpperCase() + s.slice(1)
}
