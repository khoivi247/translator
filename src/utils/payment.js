const ORDER_KEY = 'khoividev_topup_orders'

export const BANK_INFO = {
  bank: 'AGRIBANK',
  bankName: 'Agribank',
  account: '8888347452753',
  owner: 'LINH KHOI VI',
  store: 'KHOIVIDEV',
}

export const CUSTOM_CREDIT_PRICE_VND = 5000
export const CUSTOM_CREDIT_QUANTITY = 75

export function creditsFromAmount(amount) {
  const value = Math.max(0, Math.floor(Number(amount) || 0))
  const units = Math.floor(value / CUSTOM_CREDIT_PRICE_VND)
  return units * CUSTOM_CREDIT_QUANTITY
}

export function amountFromCredits(credits) {
  const value = Math.max(0, Math.floor(Number(credits) || 0))
  const units = Math.ceil(value / CUSTOM_CREDIT_QUANTITY)
  return units * CUSTOM_CREDIT_PRICE_VND
}

export function generateTopupCode() {
  const time = Date.now().toString(36).toUpperCase().slice(-6)
  let random = ''
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let i = 0; i < 4; i += 1) {
    random += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `NAP${time}${random}`
}

export function buildVietQrUrl({ amount, description, download = false, template = 'compact2' }) {
  const params = new URLSearchParams({
    acc: BANK_INFO.account,
    bank: BANK_INFO.bank,
    amount: String(Math.max(0, Math.floor(Number(amount) || 0))),
    des: description || '',
    template,
    showinfo: 'false',
    download: String(Boolean(download)),
    fullacc: 'false',
    holder: BANK_INFO.owner,
    store: BANK_INFO.store,
  })
  return `https://vietqr.app/img?${params.toString()}`
}

export function readTopupOrders() {
  try {
    const raw = localStorage.getItem(ORDER_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveTopupOrders(orders) {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders.slice(0, 20)))
  } catch {
    // localStorage unavailable
  }
}

export function createTopupOrder(order) {
  const orders = readTopupOrders()
  const next = [order, ...orders.filter((item) => item.code !== order.code)]
  saveTopupOrders(next)
  return order
}

export function updateTopupOrder(code, updates) {
  const orders = readTopupOrders()
  const next = orders.map((item) => (item.code === code ? { ...item, ...updates } : item))
  saveTopupOrders(next)
  return next.find((item) => item.code === code) || null
}

export function getTopupOrder(code) {
  return readTopupOrders().find((item) => item.code === code) || null
}

export function latestPendingTopupOrder() {
  return readTopupOrders().find((item) => item.status === 'pending') || null
}

export function formatVnd(value) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.floor(Number(value) || 0)))}₫`
}
