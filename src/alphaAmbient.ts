/** Soft ambient pad with a very subtle ~10 Hz alpha pulse. */

const ALPHA_HZ = 10

type AmbientNodes = {
  ctx: AudioContext
  master: GainNode
  oscillators: OscillatorNode[]
  noise: AudioBufferSourceNode
  lfo: OscillatorNode
  pulseLfo: OscillatorNode
}

export class AlphaAmbient {
  private nodes: AmbientNodes | null = null
  private enabled = true
  private fading = false

  setEnabled(on: boolean) {
    this.enabled = on
    if (!on && this.nodes) void this.stop(0.6)
  }

  isEnabled() {
    return this.enabled
  }

  async start() {
    if (!this.enabled) return
    if (this.nodes) {
      await this.resume()
      return
    }

    const ctx = new AudioContext()
    if (ctx.state === 'suspended') await ctx.resume()

    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const warmFilter = ctx.createBiquadFilter()
    warmFilter.type = 'lowpass'
    warmFilter.frequency.value = 680
    warmFilter.Q.value = 0.55
    warmFilter.connect(master)

    const padGain = ctx.createGain()
    padGain.gain.value = 0.7
    padGain.connect(warmFilter)

    // Soft stacked sines — calm drone chord (C3-ish cluster)
    const partials: Array<{ freq: number; type: OscillatorType; gain: number; detune: number }> = [
      { freq: 65.41, type: 'sine', gain: 0.22, detune: 0 },
      { freq: 98.0, type: 'sine', gain: 0.16, detune: -4 },
      { freq: 130.81, type: 'triangle', gain: 0.08, detune: 3 },
      { freq: 196.0, type: 'sine', gain: 0.07, detune: -6 },
      { freq: 261.63, type: 'sine', gain: 0.035, detune: 5 },
      { freq: 329.63, type: 'sine', gain: 0.02, detune: -2 },
    ]

    const oscillators: OscillatorNode[] = []
    const now = ctx.currentTime

    for (const partial of partials) {
      const osc = ctx.createOscillator()
      osc.type = partial.type
      osc.frequency.value = partial.freq
      osc.detune.value = partial.detune

      const g = ctx.createGain()
      g.gain.value = partial.gain
      osc.connect(g)
      g.connect(padGain)
      osc.start(now)
      oscillators.push(osc)
    }

    // Slow breath on the filter — gentle swell
    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.05
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 180
    lfo.connect(lfoGain)
    lfoGain.connect(warmFilter.frequency)
    lfo.start(now)

    // Very soft amplitude pulse at alpha rate (felt more than heard)
    const pulseLfo = ctx.createOscillator()
    pulseLfo.type = 'sine'
    pulseLfo.frequency.value = ALPHA_HZ
    const pulseDepth = ctx.createGain()
    pulseDepth.gain.value = 0.04
    pulseLfo.connect(pulseDepth)
    pulseDepth.connect(padGain.gain)
    pulseLfo.start(now)

    // Soft air / space noise
    const noiseGain = ctx.createGain()
    noiseGain.gain.value = 0.012
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'lowpass'
    noiseFilter.frequency.value = 420
    noiseFilter.Q.value = 0.4
    const noise = ctx.createBufferSource()
    noise.buffer = createSoftNoiseBuffer(ctx, 6)
    noise.loop = true
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(master)
    noise.start(now)

    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(0, now)
    master.gain.linearRampToValueAtTime(0.85, now + 3.5)

    this.nodes = { ctx, master, oscillators, noise, lfo, pulseLfo }
  }

  async pause() {
    if (!this.nodes) return
    const { ctx, master } = this.nodes
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(0.0001, now + 0.5)
    window.setTimeout(() => {
      if (this.nodes && ctx.state === 'running') void ctx.suspend()
    }, 520)
  }

  async resume() {
    if (!this.enabled || !this.nodes) return
    const { ctx, master } = this.nodes
    if (ctx.state === 'suspended') await ctx.resume()
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
    master.gain.linearRampToValueAtTime(0.85, now + 1.4)
  }

  async stop(fadeSec = 1.8) {
    if (!this.nodes || this.fading) return
    this.fading = true
    const nodes = this.nodes
    const { ctx, master } = nodes
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
    master.gain.linearRampToValueAtTime(0.0001, now + fadeSec)

    window.setTimeout(() => {
      try {
        for (const osc of nodes.oscillators) osc.stop()
        nodes.lfo.stop()
        nodes.pulseLfo.stop()
        nodes.noise.stop()
      } catch {
        // Already stopped.
      }
      void nodes.ctx.close()
      this.nodes = null
      this.fading = false
    }, fadeSec * 1000 + 50)
  }
}

function createSoftNoiseBuffer(ctx: AudioContext, seconds: number) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    let b3 = 0
    let b4 = 0
    let b5 = 0
    let b6 = 0

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
      b6 = white * 0.115926
      data[i] = pink * 0.08
    }
  }

  return buffer
}
