export function shuffle<T>(items: readonly T[], random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function mean(items: number[]) {
  return items.length ? items.reduce((sum, n) => sum + n, 0) / items.length : null
}
