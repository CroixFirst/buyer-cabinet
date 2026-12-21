import { reactive } from 'vue'

export const toasts = reactive([])
let sequence = 0

export function toast(msg, tone = 'info', ttl = 3500) {
  const id = ++sequence
  toasts.push({ id, msg, tone })
  setTimeout(() => dismissToast(id), ttl)
  return id
}

export function dismissToast(id) {
  const index = toasts.findIndex((item) => item.id === id)
  if (index !== -1) toasts.splice(index, 1)
}
