export type SoundKind = 'move' | 'capture' | 'check' | 'checkmate' | 'start' | 'gameover' | 'promote'

let ctx: AudioContext | null = null
let master: GainNode
let noiseBuf: AudioBuffer

function audio(): AudioContext | null {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.connect(ctx.destination)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume() // browsers lock audio until a user gesture
  return ctx
}

function tone(c: AudioContext, freq: number, at: number, dur: number, gain: number, type: OscillatorType = 'sine', endFreq = freq) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  o.frequency.exponentialRampToValueAtTime(endFreq, at + dur)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(master)
  o.start(at)
  o.stop(at + dur + 0.02)
}

/** A short filtered noise burst: the "wood on wood" click of a piece landing. */
function knock(c: AudioContext, at: number, dur: number, gain: number, cutoff: number) {
  const s = c.createBufferSource()
  const f = c.createBiquadFilter()
  const g = c.createGain()
  s.buffer = noiseBuf
  f.type = 'lowpass'
  f.frequency.value = cutoff
  g.gain.setValueAtTime(gain, at)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  s.connect(f).connect(g).connect(master)
  s.start(at)
  s.stop(at + dur + 0.02)
}

export function playSound(kind: SoundKind, volume: number) {
  const c = audio()
  if (!c || volume <= 0) return
  master.gain.value = volume * volume // perceptual curve: the slider feels linear
  const t = c.currentTime + 0.005
  switch (kind) {
    case 'move':
      knock(c, t, 0.05, 0.5, 1800)
      tone(c, 190, t, 0.07, 0.35, 'sine', 120)
      break
    case 'capture':
      knock(c, t, 0.09, 0.9, 3200)
      tone(c, 140, t, 0.12, 0.5, 'sine', 70)
      break
    case 'check':
      knock(c, t, 0.06, 0.6, 2200)
      tone(c, 660, t + 0.05, 0.14, 0.18, 'triangle')
      tone(c, 880, t + 0.11, 0.2, 0.16, 'triangle')
      break
    case 'checkmate':
      knock(c, t, 0.09, 0.8, 3000)
      ;[392, 311, 262].forEach((f, i) => tone(c, f, t + 0.12 + i * 0.13, 0.6, 0.2, 'triangle'))
      break
    case 'gameover':
      tone(c, 440, t, 0.3, 0.2, 'triangle')
      tone(c, 330, t + 0.16, 0.5, 0.2, 'triangle')
      break
    case 'start':
      tone(c, 440, t, 0.18, 0.2)
      tone(c, 660, t + 0.1, 0.3, 0.2)
      break
    case 'promote':
      knock(c, t, 0.05, 0.4, 2000)
      ;[523, 659, 784, 1047].forEach((f, i) => tone(c, f, t + i * 0.06, 0.18, 0.16, 'triangle'))
      break
  }
}
