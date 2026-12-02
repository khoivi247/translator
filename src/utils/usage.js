export const USAGE_COSTS = {
  dubbing: 50,
  subtitle: 50,
  translate: 15,
  extract: 15,
  other: 15,
}

export function usageCost(feature, quantity = 1) {
  return (USAGE_COSTS[feature] ?? USAGE_COSTS.other) * Math.max(1, Number(quantity) || 1)
}

export async function chargeCredits({ token, feature, refreshUser, quantity = 1 }) {
  if (!token || token.startsWith('local_')) {
    const error = new Error('AUTH_REQUIRED')
    error.code = 'AUTH_REQUIRED'
    throw error
  }

  const res = await fetch('/api/transactions/use', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ feature, quantity }),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(data?.message || 'Credit charge failed')
    error.code = res.status === 402 ? 'INSUFFICIENT_CREDITS' : 'USAGE_FAILED'
    error.cost = data?.cost
    throw error
  }

  await refreshUser?.()
  return data
}
