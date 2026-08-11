import './style.css'
import { AlphaAmbient } from './alphaAmbient'
import { buildArcTable, lemniscate, tAtArcLength } from './infinity'

type SpeedKey = 'lent' | 'moyen' | 'rapide'
/** Durée en secondes : 5 / 10 / 15 minutes. */
type DurationKey = 300 | 600 | 900

const SPEED_PX_PER_SEC: Record<SpeedKey, number> = {
  lent: 140,
  moyen: 200,
  rapide: 330,
}

const SPEED_LABEL: Record<SpeedKey, string> = {
  lent: 'Lent',
  moyen: 'Moyen',
  rapide: 'Rapide',
}

const DURATION_LABEL: Record<DurationKey, string> = {
  300: '5 min',
  600: '10 min',
  900: '15 min',
}

const app = document.querySelector<HTMLDivElement>('#app')!

const state = {
  duration: 600 as DurationKey,
  speed: 'moyen' as SpeedKey,
  running: false,
  paused: false,
  direction: 1,
  elapsed: 0,
  arcPos: 0,
  lastTs: 0,
  reversedOnce: false,
  soundEnabled: true,
  wakeLock: null as WakeLockSentinel | null,
}

const ambient = new AlphaAmbient()
const arcTable = buildArcTable()

app.innerHTML = `
  <div class="app-shell">
    <section class="screen intro is-active" data-screen="intro" aria-label="Accueil">
      <div class="intro-inner">
        <header class="brand">
          <svg class="brand-mark" viewBox="0 0 72 36" fill="none" aria-hidden="true">
            <path
              d="M4 18c0-6.5 5.2-11.5 11.5-11.5 8 0 12.5 11.5 20.5 11.5s12.5-11.5 20.5-11.5C62.8 6.5 68 11.5 68 18s-5.2 11.5-11.5 11.5c-8 0-12.5-11.5-20.5-11.5s-12.5 11.5-20.5 11.5C9.2 29.5 4 24.5 4 18z"
              stroke="currentColor"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <h1>Oculus</h1>
          <p>
            Améliorez votre lecture et votre concentration en suivant deux yeux le point lumineux
          </p>
        </header>

        <ol class="steps">
          <li><span>1</span>Placez-vous à environ un bras de l’écran, dans un endroit calme.</li>
          <li><span>2</span>Gardez la tête immobile et suivez uniquement le point du regard.</li>
          <li><span>3</span>Sur téléphone, tournez l’appareil en mode paysage pour utiliser toute la largeur.</li>
        </ol>

        <div class="controls">
          <div class="control-row">
            <label>
              Durée
              <strong data-duration-label>10 min</strong>
            </label>
            <div class="segmented" role="group" aria-label="Durée de l’exercice">
              <button type="button" data-duration="300">5 min</button>
              <button type="button" data-duration="600" class="is-selected">10 min</button>
              <button type="button" data-duration="900">15 min</button>
            </div>
          </div>

          <div class="control-row">
            <label>
              Vitesse
              <strong data-speed-label>Moyen</strong>
            </label>
            <div class="segmented" role="group" aria-label="Vitesse du point">
              <button type="button" data-speed="lent">Lent</button>
              <button type="button" data-speed="moyen" class="is-selected">Moyen</button>
              <button type="button" data-speed="rapide">Rapide</button>
            </div>
          </div>

          <div class="control-row">
            <label>
              Ambiance
              <strong data-sound-label>Ondes alpha</strong>
            </label>
            <div class="segmented segmented-2" role="group" aria-label="Musique d’ambiance">
              <button type="button" data-sound="on" class="is-selected">Activée</button>
              <button type="button" data-sound="off">Coupée</button>
            </div>
          </div>

          <button type="button" class="cta" data-action="start">Commencer</button>
        </div>

        <p class="hint">Casque conseillé pour les ondes alpha. Sur PC, l’exercice s’ouvre en plein écran.</p>
      </div>
    </section>

    <section class="screen exercise" data-screen="exercise" aria-label="Exercice">
      <canvas class="exercise-canvas" aria-hidden="true"></canvas>
      <div class="exercise-ui">
        <div class="top-bar">
          <button type="button" class="icon-btn" data-action="stop" aria-label="Quitter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M15 6l-6 6 6 6"/>
            </svg>
          </button>
          <div class="pill">Temps <strong data-timer>10:00</strong></div>
          <div class="pill">Sens <strong data-direction>→</strong></div>
          <button type="button" class="icon-btn desktop-only" data-action="fullscreen" aria-label="Plein écran">
            <svg data-fs-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          </button>
        </div>

        <div class="center-prompt" data-prompt>
          <h2 data-prompt-title></h2>
          <p data-prompt-text></p>
        </div>

        <div class="bottom-bar">
          <button type="button" class="action-btn" data-action="toggle-pause">Pause</button>
          <button type="button" class="action-btn" data-action="toggle-sound">Son</button>
          <button type="button" class="action-btn" data-action="reverse">Inverser</button>
        </div>
      </div>
    </section>

    <div class="rotate-gate" data-rotate-gate aria-live="polite">
      <div class="rotate-card">
        <svg class="rotate-icon" viewBox="0 0 72 72" fill="none" aria-hidden="true">
          <rect x="18" y="10" width="28" height="48" rx="5" stroke="currentColor" stroke-width="3"/>
          <circle cx="32" cy="50" r="2.5" fill="currentColor"/>
        </svg>
        <h2>Tournez l’écran</h2>
        <p>Pour tracer le huit couché sur toute la largeur, utilisez le mode paysage.</p>
      </div>
    </div>
  </div>
`

const intro = app.querySelector<HTMLElement>('[data-screen="intro"]')!
const exercise = app.querySelector<HTMLElement>('[data-screen="exercise"]')!
const canvas = app.querySelector<HTMLCanvasElement>('.exercise-canvas')!
const ctx = canvas.getContext('2d')!
const timerEl = app.querySelector<HTMLElement>('[data-timer]')!
const directionEl = app.querySelector<HTMLElement>('[data-direction]')!
const pauseBtn = app.querySelector<HTMLButtonElement>('[data-action="toggle-pause"]')!
const promptEl = app.querySelector<HTMLElement>('[data-prompt]')!
const promptTitle = app.querySelector<HTMLElement>('[data-prompt-title]')!
const promptText = app.querySelector<HTMLElement>('[data-prompt-text]')!
const durationLabel = app.querySelector<HTMLElement>('[data-duration-label]')!
const speedLabel = app.querySelector<HTMLElement>('[data-speed-label]')!
const soundLabel = app.querySelector<HTMLElement>('[data-sound-label]')!
const rotateGate = app.querySelector<HTMLElement>('[data-rotate-gate]')!
const fullscreenBtn = app.querySelector<HTMLButtonElement>('[data-action="fullscreen"]')!
const soundBtn = app.querySelector<HTMLButtonElement>('[data-action="toggle-sound"]')!
const fsIcon = app.querySelector<SVGElement>('[data-fs-icon]')!

let promptTimer = 0
let raf = 0
let dpr = 1

const FS_ENTER_PATH =
  'M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3'
const FS_EXIT_PATH =
  'M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3'

function isFullscreen() {
  return Boolean(document.fullscreenElement)
}

function updateFullscreenButton() {
  const active = isFullscreen()
  fullscreenBtn.setAttribute('aria-label', active ? 'Quitter le plein écran' : 'Plein écran')
  const path = fsIcon.querySelector('path')
  if (path) path.setAttribute('d', active ? FS_EXIT_PATH : FS_ENTER_PATH)
}

async function enterFullscreen() {
  if (isFullscreen()) return
  const root = document.documentElement
  try {
    if (root.requestFullscreen) {
      await root.requestFullscreen()
    }
  } catch {
    // User denied or unsupported.
  }
}

async function exitFullscreen() {
  if (!isFullscreen()) return
  try {
    await document.exitFullscreen()
  } catch {
    // Ignore.
  }
}

async function toggleFullscreen() {
  if (isFullscreen()) await exitFullscreen()
  else await enterFullscreen()
}

function showScreen(name: 'intro' | 'exercise') {
  intro.classList.toggle('is-active', name === 'intro')
  exercise.classList.toggle('is-active', name === 'exercise')
  updateRotateGate()
}

function updateRotateGate() {
  const isPhonePortrait =
    exercise.classList.contains('is-active') &&
    window.matchMedia('(orientation: portrait) and (max-width: 900px) and (hover: none)').matches
  rotateGate.classList.toggle('is-visible', isPhonePortrait)
}

function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r.toString().padStart(2, '0')}`
}

function updateHud() {
  const remaining = Math.max(0, state.duration - state.elapsed)
  timerEl.textContent = formatTime(remaining)
  directionEl.textContent = state.direction > 0 ? '→' : '←'
  pauseBtn.textContent = state.paused ? 'Reprendre' : 'Pause'
  soundBtn.textContent = state.soundEnabled ? 'Son' : 'Muet'
}

function showPrompt(title: string, text: string, ms = 1600) {
  promptTitle.textContent = title
  promptText.textContent = text
  promptEl.classList.add('is-visible')
  window.clearTimeout(promptTimer)
  promptTimer = window.setTimeout(() => {
    promptEl.classList.remove('is-visible')
  }, ms)
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      state.wakeLock = await navigator.wakeLock.request('screen')
      state.wakeLock.addEventListener('release', () => {
        state.wakeLock = null
      })
    }
  } catch {
    // Unsupported or denied.
  }
}

async function releaseWakeLock() {
  try {
    await state.wakeLock?.release()
  } catch {
    // Ignore.
  }
  state.wakeLock = null
}

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  const { clientWidth: w, clientHeight: h } = canvas
  canvas.width = Math.max(1, Math.floor(w * dpr))
  canvas.height = Math.max(1, Math.floor(h * dpr))
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function pathScale() {
  const margin = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.1
  const usableW = canvas.clientWidth - margin * 2
  const usableH = canvas.clientHeight - margin * 2
  const scaleX = usableW / (2 * Math.SQRT2)
  const scaleY = usableH / Math.SQRT2
  return Math.min(scaleX, scaleY)
}

function drawFrame() {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  ctx.clearRect(0, 0, w, h)

  const bg = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    0,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72,
  )
  bg.addColorStop(0, '#121f1c')
  bg.addColorStop(1, '#070d0c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const scale = pathScale()
  const cx = w / 2
  const cy = h / 2

  ctx.beginPath()
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * Math.PI * 2
    const p = lemniscate(t, scale)
    const x = cx + p.x
    const y = cy + p.y
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = 'rgba(183, 207, 198, 0.12)'
  ctx.lineWidth = 2
  ctx.stroke()

  const t = tAtArcLength(arcTable, state.arcPos)
  const point = lemniscate(t, scale)
  const x = cx + point.x
  const y = cy + point.y

  const halo = ctx.createRadialGradient(x, y, 0, x, y, 28)
  halo.addColorStop(0, 'rgba(232, 184, 109, 0.35)')
  halo.addColorStop(1, 'rgba(232, 184, 109, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(x, y, 28, 0, Math.PI * 2)
  ctx.fill()

  ctx.beginPath()
  ctx.arc(x, y, 10, 0, Math.PI * 2)
  ctx.fillStyle = '#f2c984'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(x - 2.5, y - 2.5, 3, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.fill()
}

function loop(ts: number) {
  if (!state.running) return

  if (!state.lastTs) state.lastTs = ts
  const dt = Math.min(0.05, (ts - state.lastTs) / 1000)
  state.lastTs = ts

  const portraitBlocked = rotateGate.classList.contains('is-visible')

  if (!state.paused && !portraitBlocked) {
    const scale = pathScale()
    const speed = SPEED_PX_PER_SEC[state.speed]
    const unitPerSec = speed / Math.max(scale, 1)
    state.arcPos += state.direction * unitPerSec * dt
    state.elapsed += dt

    if (!state.reversedOnce && state.elapsed >= state.duration / 2) {
      state.reversedOnce = true
      state.direction = -1
      showPrompt('Changez de sens', 'Continuez à suivre le point dans l’autre direction.')
    }

    if (state.elapsed >= state.duration) {
      void finishSession()
      return
    }

    updateHud()
  }

  drawFrame()
  raf = requestAnimationFrame(loop)
}

async function startSession() {
  state.running = true
  state.paused = false
  state.direction = 1
  state.elapsed = 0
  state.arcPos = 0
  state.lastTs = 0
  state.reversedOnce = false
  updateHud()
  showScreen('exercise')

  // Démarrer le son tout de suite (geste utilisateur), avant le plein écran.
  await ambient.start()

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    await enterFullscreen()
  }
  resizeCanvas()
  drawFrame()
  showPrompt('Suivez le point', 'Tête immobile, regard souple.', 1800)
  await requestWakeLock()
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(loop)
}

async function finishSession() {
  state.running = false
  cancelAnimationFrame(raf)
  await ambient.stop()
  await releaseWakeLock()
  await exitFullscreen()
  showPrompt('Bravo', 'Exercice terminé. Vous pouvez recommencer.', 2000)
  window.setTimeout(() => {
    showScreen('intro')
  }, 1600)
}

async function stopSession() {
  state.running = false
  cancelAnimationFrame(raf)
  await ambient.stop()
  await releaseWakeLock()
  await exitFullscreen()
  showScreen('intro')
}

function reverseDirection() {
  state.direction *= -1
  updateHud()
  showPrompt(
    'Sens inversé',
    state.direction > 0 ? 'Vers la droite.' : 'Vers la gauche.',
    1200,
  )
}

function togglePause() {
  state.paused = !state.paused
  state.lastTs = 0
  updateHud()
  if (state.paused) {
    void ambient.pause()
    showPrompt('Pause', 'Reprenez quand vous êtes prêt.', 1200)
  } else {
    void ambient.resume()
    promptEl.classList.remove('is-visible')
  }
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled
  ambient.setEnabled(state.soundEnabled)
  soundLabel.textContent = state.soundEnabled ? 'Ondes alpha' : 'Coupée'
  app.querySelectorAll('[data-sound]').forEach((el) => {
    const on = el.getAttribute('data-sound') === 'on'
    el.classList.toggle('is-selected', on === state.soundEnabled)
  })
  updateHud()
  if (state.running && state.soundEnabled && !state.paused) {
    void ambient.start()
  }
}

app.querySelectorAll<HTMLButtonElement>('[data-duration]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = Number(btn.dataset.duration) as DurationKey
    state.duration = value
    durationLabel.textContent = DURATION_LABEL[value]
    app.querySelectorAll('[data-duration]').forEach((el) => {
      el.classList.toggle('is-selected', el === btn)
    })
  })
})

app.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.speed as SpeedKey
    state.speed = value
    speedLabel.textContent = SPEED_LABEL[value]
    app.querySelectorAll('[data-speed]').forEach((el) => {
      el.classList.toggle('is-selected', el === btn)
    })
  })
})

app.querySelectorAll<HTMLButtonElement>('[data-sound]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const on = btn.dataset.sound === 'on'
    state.soundEnabled = on
    ambient.setEnabled(on)
    soundLabel.textContent = on ? 'Ondes alpha' : 'Coupée'
    app.querySelectorAll('[data-sound]').forEach((el) => {
      el.classList.toggle('is-selected', el === btn)
    })
  })
})

app.querySelector('[data-action="start"]')!.addEventListener('click', () => {
  void startSession()
})

app.querySelector('[data-action="stop"]')!.addEventListener('click', () => {
  void stopSession()
})

app.querySelector('[data-action="reverse"]')!.addEventListener('click', reverseDirection)
app.querySelector('[data-action="toggle-sound"]')!.addEventListener('click', toggleSound)
fullscreenBtn.addEventListener('click', () => {
  void toggleFullscreen()
})
pauseBtn.addEventListener('click', togglePause)

canvas.addEventListener('pointerdown', () => {
  if (state.running) togglePause()
})

window.addEventListener('resize', () => {
  if (exercise.classList.contains('is-active')) {
    resizeCanvas()
    drawFrame()
  }
  updateRotateGate()
})

document.addEventListener('fullscreenchange', () => {
  updateFullscreenButton()
  if (exercise.classList.contains('is-active')) {
    resizeCanvas()
    drawFrame()
  }
})

window.addEventListener('orientationchange', () => {
  window.setTimeout(() => {
    updateRotateGate()
    if (exercise.classList.contains('is-active')) {
      resizeCanvas()
      drawFrame()
    }
  }, 120)
})

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.running && !state.paused) {
    void requestWakeLock()
  }
})

updateFullscreenButton()
