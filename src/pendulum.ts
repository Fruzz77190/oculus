/** Pendulum geometry and soft particle dust for the esoteric scene. */

export type Particle = {
  x: number
  y: number
  r: number
  a: number
  vx: number
  vy: number
  twinkle: number
}

export function createParticles(count: number, w: number, h: number): Particle[] {
  const list: Particle[] = []
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 2.2,
      a: 0.08 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 8,
      vy: -4 - Math.random() * 10,
      twinkle: Math.random() * Math.PI * 2,
    })
  }
  return list
}

export function stepParticles(particles: Particle[], dt: number, w: number, h: number) {
  for (const p of particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.twinkle += dt * (1.2 + p.r)
    if (p.y < -10 || p.x < -20 || p.x > w + 20) {
      p.x = Math.random() * w
      p.y = h + 10 + Math.random() * 40
      p.vy = -4 - Math.random() * 10
    }
  }
}

export function pendulumBob(
  pivotX: number,
  pivotY: number,
  length: number,
  angle: number,
): { x: number; y: number } {
  return {
    x: pivotX + Math.sin(angle) * length,
    y: pivotY + Math.cos(angle) * length,
  }
}

/** Angular speed (rad/s of the phase) mapped from UI speed. */
export const PENDULUM_OMEGA = {
  lent: 0.85,
  moyen: 1.25,
  rapide: 1.85,
} as const

export const PENDULUM_MAX_ANGLE = (38 * Math.PI) / 180
