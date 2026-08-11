/** Lemniscate of Bernoulli — horizontal infinity (∞). */
export function lemniscate(t: number, scale: number): { x: number; y: number } {
  const s = Math.sin(t)
  const c = Math.cos(t)
  const denom = 1 + s * s
  const a = scale * Math.SQRT2
  return {
    x: (a * c) / denom,
    y: (a * s * c) / denom,
  }
}

/** Approximate arc-length table for near-constant visual speed. */
export function buildArcTable(samples = 720): {
  ts: Float64Array
  lengths: Float64Array
  total: number
} {
  const ts = new Float64Array(samples + 1)
  const lengths = new Float64Array(samples + 1)
  let total = 0
  let prev = lemniscate(0, 1)

  ts[0] = 0
  lengths[0] = 0

  for (let i = 1; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2
    const p = lemniscate(t, 1)
    const dx = p.x - prev.x
    const dy = p.y - prev.y
    total += Math.hypot(dx, dy)
    ts[i] = t
    lengths[i] = total
    prev = p
  }

  return { ts, lengths, total }
}

export function tAtArcLength(
  table: { ts: Float64Array; lengths: Float64Array; total: number },
  distance: number,
): number {
  const { ts, lengths, total } = table
  if (total === 0) return 0

  let d = ((distance % total) + total) % total
  let lo = 0
  let hi = lengths.length - 1

  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (lengths[mid] < d) lo = mid + 1
    else hi = mid
  }

  const i = Math.max(1, lo)
  const l0 = lengths[i - 1]
  const l1 = lengths[i]
  const t0 = ts[i - 1]
  const t1 = ts[i]
  const w = l1 === l0 ? 0 : (d - l0) / (l1 - l0)
  return t0 + (t1 - t0) * w
}
